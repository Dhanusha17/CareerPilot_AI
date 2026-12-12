
from fastapi import (
    APIRouter, UploadFile, File,
    Depends,
    HTTPException
)

from sqlalchemy.orm import Session

from app.core.database import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User
from app.core.ai_limiter import check_ai_limit
from app.schemas.resume import (
    ResumeCreate,
    ResumeUpdate,
    ResumeResponse,
    ResumeAIRequest,
    ResumeKeywordRequest
)

from app.services.resume_service import (
    get_resumes,
    get_resume,
    create_resume,
    update_resume,
    delete_resume,
    analyze_keywords,
    improve_resume
)

from app.services.ai_service import AIServiceError


router = APIRouter(
    prefix="/api/resumes",
    tags=["Resumes"]
)


def approved_user(
    user: User = Depends(get_current_user)
):

    if user.status != "approved":
        raise HTTPException(
            status_code=403,
            detail="Account access not approved"
        )

    return user


@router.get(
    "/",
    response_model=list[ResumeResponse]
)
def list_resumes(
    db: Session = Depends(get_db),
    user: User = Depends(approved_user)
):

    return get_resumes(db, user.id)


@router.post(
    "/",
    response_model=ResumeResponse,
    status_code=201
)
def add_resume(
    data: ResumeCreate,
    db: Session = Depends(get_db),
    user: User = Depends(approved_user)
):

    return create_resume(db, user.id, data)


@router.post("/keywords")
def keyword_analysis(
    data: ResumeKeywordRequest,
    user: User = Depends(approved_user)
):

    return analyze_keywords(
        data.content,
        data.keywords
    )


@router.post("/improve")
def ai_improvement(
    data: ResumeAIRequest,
    user: User = Depends(approved_user)
):

    # Administrator-only until AI quotas are implemented.
    if user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="AI resume review is currently admin-only"
        )

    check_ai_limit(user.id)
    try:

        return improve_resume(data)

    except AIServiceError as error:

        raise HTTPException(
            status_code=503,
            detail=str(error)
        )


@router.post("/extract")
def extract_resume(file: UploadFile = File(...), user: User = Depends(approved_user)):
    from io import BytesIO
    from pathlib import Path
    from zipfile import ZipFile
    from pypdf import PdfReader
    from docx import Document
    raw = file.file.read(5 * 1024 * 1024 + 1)
    if len(raw) > 5 * 1024 * 1024:
        raise HTTPException(413, "Maximum file size is 5 MB")
    suffix = Path(file.filename or "").suffix.lower()
    try:
        if suffix == ".pdf":
            reader = PdfReader(BytesIO(raw))
            if len(reader.pages) > 30:
                raise HTTPException(422, "Maximum 30 pages")
            content = "\n".join(p.extract_text() or "" for p in reader.pages)
        elif suffix == ".docx":
            with ZipFile(BytesIO(raw)) as archive:
                if sum(i.file_size for i in archive.infolist()) > 25 * 1024 * 1024:
                    raise HTTPException(422, "Document is too large")
            doc = Document(BytesIO(raw))
            content = "\n".join(p.text for p in doc.paragraphs)
        elif suffix == ".txt":
            content = raw.decode("utf-8-sig")
        else:
            raise HTTPException(415, "Use PDF, DOCX or TXT")
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(422, "Unable to read document") from None
    if not content.strip():
        raise HTTPException(422, "No text found; scanned PDFs are not supported")
    if len(content) > 30000:
        raise HTTPException(422, "Resume text exceeds 30000 characters")
    return {"content": content}

@router.get(
    "/{resume_id}",
    response_model=ResumeResponse
)
def resume_details(
    resume_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(approved_user)
):

    return get_resume(db, resume_id, user.id)


@router.put(
    "/{resume_id}",
    response_model=ResumeResponse
)
def edit_resume(
    resume_id: int,
    data: ResumeUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(approved_user)
):

    return update_resume(
        db, resume_id, user.id, data
    )


@router.delete("/{resume_id}")
def remove_resume(
    resume_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(approved_user)
):

    return delete_resume(
        db, resume_id, user.id
    )

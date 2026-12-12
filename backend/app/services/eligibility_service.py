
from datetime import date

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.profile import Profile
from app.models.user import User
from app.models.job import Job


def normalize(value):
    return "".join(
        character
        for character in str(value or "").lower()
        if character.isalnum()
    )


def normalize_degree(value):
    aliases = {
        "be": "be",
        "bachelorofengineering": "be",
        "btech": "btech",
        "bacheloroftechnology": "btech",
    }

    value = normalize(value)
    return aliases.get(value, value)


def normalize_department(value):
    aliases = {
        "cse": "cse",
        "computerscience": "cse",
        "computerscienceengineering": "cse",
        "computerscienceandengineering": "cse",
        "it": "it",
        "informationtechnology": "it",
        "ece": "ece",
        "electronicsandcommunicationengineering": "ece",
    }

    value = normalize(value)
    return aliases.get(value, value)


def evaluate_job(db: Session, user: User, job: Job):

    profile = db.execute(
        select(Profile).where(
            Profile.user_id == user.id
        )
    ).scalar_one_or_none()

    checks = []
    preferences = []

    def add_check(name, status, reason):
        checks.append({
            "name": name,
            "status": status,
            "reason": reason
        })

    def minimum_check(name, actual, required):

        if required is None:
            add_check(
                name,
                "not_required",
                "No minimum requirement specified."
            )

        elif actual is None:
            add_check(
                name,
                "unknown",
                "Complete this field in your profile."
            )

        elif actual >= required:
            add_check(
                name,
                "passed",
                f"Your value: {actual}. Required: {required}."
            )

        else:
            add_check(
                name,
                "failed",
                f"Your value: {actual}. Required: {required}."
            )

    # Graduation year

    batches = job.eligible_batches or []

    if not batches:
        add_check(
            "Graduation Year",
            "not_required",
            "No batch restriction recorded."
        )

    elif user.graduation_year in batches:
        add_check(
            "Graduation Year",
            "passed",
            f"{user.graduation_year} batch is accepted."
        )

    else:
        add_check(
            "Graduation Year",
            "failed",
            f"Accepted batches: {batches}"
        )

    # Degree

    degrees = [
        normalize_degree(item)
        for item in (job.eligible_degrees or [])
    ]

    if not degrees:
        add_check(
            "Degree",
            "not_required",
            "No degree restriction recorded."
        )

    elif not user.degree:
        add_check(
            "Degree",
            "unknown",
            "Add your degree to your profile."
        )

    elif normalize_degree(user.degree) in degrees:
        add_check(
            "Degree",
            "passed",
            "Your degree matches."
        )

    else:
        add_check(
            "Degree",
            "failed",
            f"Accepted degrees: {job.eligible_degrees}"
        )

    # Department

    department = profile.department if profile else None

    departments = [
        normalize_department(item)
        for item in (job.eligible_departments or [])
    ]

    if not departments:
        add_check(
            "Department",
            "not_required",
            "No department restriction recorded."
        )

    elif not department:
        add_check(
            "Department",
            "unknown",
            "Add your department to your profile."
        )

    elif normalize_department(department) in departments:
        add_check(
            "Department",
            "passed",
            "Your department matches."
        )

    else:
        add_check(
            "Department",
            "failed",
            f"Accepted departments: {job.eligible_departments}"
        )

    # Academic requirements

    minimum_check(
        "CGPA",
        profile.cgpa if profile else None,
        job.min_cgpa
    )

    minimum_check(
        "10th Percentage",
        profile.tenth_percentage if profile else None,
        job.min_10th_percentage
    )

    minimum_check(
        "12th Percentage",
        profile.twelfth_percentage if profile else None,
        job.min_12th_percentage
    )

    # Experience

    experience = (
        profile.experience_years
        if profile else None
    )

    if job.min_experience > 0:
        add_check(
            "Fresher Requirement",
            "failed",
            "This position requires previous experience."
        )

    elif experience is None:
        add_check(
            "Experience",
            "unknown",
            "Complete your experience information."
        )

    elif (
        experience < job.min_experience
        or (
            job.max_experience is not None
            and experience > job.max_experience
        )
    ):
        add_check(
            "Experience",
            "failed",
            "Your experience is outside the accepted range."
        )

    else:
        add_check(
            "Experience",
            "passed",
            "Your experience matches the requirement."
        )

    # Job availability

    available = (
        job.is_active
        and job.is_verified
        and (
            job.application_deadline is None
            or job.application_deadline >= date.today()
        )
    )

    add_check(
        "Job Availability",
        "passed" if available else "failed",
        "Job is available."
        if available
        else "Job is unpublished, unverified or expired."
    )

    # Skill matching

    user_skills = {
        normalize(skill)
        for skill in (
            (profile.skills or []) if profile else []
        )
    }

    required_skills = job.required_skills or []

    matched_skills = [
        skill for skill in required_skills
        if normalize(skill) in user_skills
    ]

    missing_skills = [
        skill for skill in required_skills
        if normalize(skill) not in user_skills
    ]

    skill_match = (
        round(
            len(matched_skills)
            / len(required_skills) * 100
        )
        if required_skills else None
    )

    # Location preference

    preferred_locations = (
        (profile.preferred_locations or [])
        if profile else []
    )

    if preferred_locations:

        location_match = any(
            normalize(location)
            and normalize(location) in normalize(job.location)
            for location in preferred_locations
        )

        preferences.append({
            "name": "Location",
            "matched": location_match,
            "value": job.location
        })

    # Working mode

    preferred_modes = (
        (profile.work_modes or [])
        if profile else []
    )

    if preferred_modes:

        mode_match = normalize(job.work_mode) in {
            normalize(mode)
            for mode in preferred_modes
        }

        preferences.append({
            "name": "Working Mode",
            "matched": mode_match,
            "value": job.work_mode
        })

    # Target roles

    target_roles = (
        (profile.target_roles or [])
        if profile else []
    )

    if target_roles:

        role_match = any(
            normalize(role)
            and normalize(role) in normalize(job.title)
            for role in target_roles
        )

        preferences.append({
            "name": "Target Role",
            "matched": role_match,
            "value": job.title
        })

    # Salary preference

    if profile and job.salary_max is not None:

        minimum = profile.expected_salary_min
        maximum = profile.expected_salary_max

        if minimum is not None or maximum is not None:

            salary_match = (
                (minimum is None or job.salary_max >= minimum)
                and (
                    maximum is None
                    or job.salary_min is None
                    or job.salary_min <= maximum
                )
            )

            preferences.append({
                "name": "Salary",
                "matched": salary_match,
                "value": (
                    f"{job.salary_min} - "
                    f"{job.salary_max} LPA"
                )
            })

    # Final eligibility decision

    failed = [
        item for item in checks
        if item["status"] == "failed"
    ]

    unknown = [
        item for item in checks
        if item["status"] == "unknown"
    ]

    if failed:
        eligibility = "Not Eligible"

    elif unknown:
        eligibility = "Incomplete Profile"

    else:
        eligibility = "Meets Recorded Criteria"

    return {
        "job_id": job.id,
        "eligibility": eligibility,
        "checks": checks,
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "skill_match_percentage": skill_match,
        "preferences": preferences,
        "failed_requirements": len(failed),
        "unknown_requirements": len(unknown)
    }

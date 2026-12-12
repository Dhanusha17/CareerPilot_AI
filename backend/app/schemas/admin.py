from typing import Literal
from pydantic import BaseModel


class UserStatusUpdate(BaseModel):

    status: Literal[
        "pending",
        "approved",
        "rejected",
        "revoked"
    ]
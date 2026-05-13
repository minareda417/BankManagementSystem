from backend.middleware.validateJWT import get_current_user
from backend.models import Branch
from backend.schemas import BranchCreate, BranchUpdate
from fastapi import APIRouter, Depends, HTTPException, status  # type: ignore
from sqlalchemy.orm import Session  # type: ignore
from ..db import get_db

branchRouter = APIRouter(tags=["Branch"])


@branchRouter.get("/getallbranchesinfo", status_code=status.HTTP_200_OK)
def get_all_branches_info(
    db: Session = Depends(get_db), current_user: str = Depends(get_current_user)
):
    try:
        branches = db.query(Branch).all()

        def _serialize(branch):
            return {
                "branch_id": getattr(branch, "branch_id", None),
                "name": getattr(branch, "name", None),
                "address": getattr(branch, "address", None),
            }

        return (
            [_serialize(branch) for branch in branches]
            if branches is not None
            else {"message": "No branches exists"}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@branchRouter.get("/getbranchinfo/{branch_id}", status_code=status.HTTP_200_OK)
def get_branch_info(
    branch_id: int,
    db: Session = Depends(get_db),
    current_user: str = Depends(get_current_user),
):
    try:
        branch = db.query(Branch).filter(Branch.branch_id == branch_id).first()
        if not branch:
            raise HTTPException(status_code=404, detail="Branch not found")

        return {
            "branch_id": getattr(branch, "branch_id", None),
            "name": getattr(branch, "name", None),
            "address": getattr(branch, "address", None),
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@branchRouter.post("/addnewbranch", status_code=status.HTTP_201_CREATED)
def add_new_branch(
    payload: BranchCreate,
    db: Session = Depends(get_db),
    current_user: str = Depends(get_current_user),
):
    try:
        branch = Branch(
            name=payload.name,
            address=payload.address,
        )
        db.add(branch)
        db.commit()
        db.refresh(branch)

        return {
            "branch_id": branch.branch_id,
            "name": branch.name,
            "address": branch.address,
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))


@branchRouter.delete("/deletebranch/{branch_id}", status_code=status.HTTP_200_OK)
def delete_branch(
    branch_id: int,
    db: Session = Depends(get_db),
    current_user: str = Depends(get_current_user),
):
    try:
        branch = db.query(Branch).filter(Branch.branch_id == branch_id).first()
        if not branch:
            raise HTTPException(status_code=404, detail="Branch not found")
        db.delete(branch)
        db.commit()
        return {"message": f"Branch {branch_id} deleted"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


@branchRouter.put("/updatebranch/{branch_id}", status_code=status.HTTP_200_OK)
def update_branch(
    payload: BranchUpdate,
    branch_id: int,
    db: Session = Depends(get_db),
    current_user: str = Depends(get_current_user),
):
    try:
        branch = db.query(Branch).filter(Branch.branch_id == branch_id).first()
        if not branch:
            raise HTTPException(status_code=404, detail="Branch not found")
        if payload.name is not None:
            branch.name = payload.name
        if payload.address is not None:
            branch.address = payload.address
        db.commit()
        db.refresh(branch)

        return {
            "branch_id": branch.branch_id,
            "name": branch.name,
            "address": branch.address,
        }

    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

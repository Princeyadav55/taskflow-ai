
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import BoardList
from app.schemas import BoardListUpdate, BoardListResponse


router = APIRouter(prefix="/api/lists", tags=["Lists"])


# Update a list
@router.put("/{list_id}", response_model=BoardListResponse)
def update_list(
    list_id: int,
    data: BoardListUpdate,
    db: Session = Depends(get_db)
):

    board_list = db.get(BoardList, list_id)

    if board_list is None:
        raise HTTPException(status_code=404, detail="List not found")

    updates = data.model_dump(exclude_unset=True)

    for field, value in updates.items():
        setattr(board_list, field, value)

    db.commit()
    db.refresh(board_list)

    return board_list


# Delete a list
@router.delete("/{list_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_list(list_id: int, db: Session = Depends(get_db)):

    board_list = db.get(BoardList, list_id)

    if board_list is None:
        raise HTTPException(status_code=404, detail="List not found")

    db.delete(board_list)
    db.commit()
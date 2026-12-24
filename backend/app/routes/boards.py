
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Board, BoardList
from app.schemas import BoardCreate, BoardUpdate, BoardResponse
from app.schemas import BoardListCreate, BoardListResponse
from app.ai.summary import generate_board_summary

router = APIRouter(prefix="/api/boards", tags=["Boards"])


# Create a new board
@router.post("/", response_model=BoardResponse, status_code=status.HTTP_201_CREATED)
def create_board(data: BoardCreate, db: Session = Depends(get_db)):

    board = Board(
        name=data.name,
        description=data.description
    )

    db.add(board)
    db.commit()
    db.refresh(board)

    return board


# Get all boards
@router.get("/", response_model=list[BoardResponse])
def get_boards(db: Session = Depends(get_db)):

    return db.query(Board).order_by(Board.id.desc()).all()


# Get one board
@router.get("/{board_id}", response_model=BoardResponse)
def get_board(board_id: int, db: Session = Depends(get_db)):

    board = db.get(Board, board_id)

    if board is None:
        raise HTTPException(
            status_code=404,
            detail="Board not found"
        )

    return board


# Update a board
@router.put("/{board_id}", response_model=BoardResponse)
def update_board(
    board_id: int,
    data: BoardUpdate,
    db: Session = Depends(get_db)
):

    board = db.get(Board, board_id)

    if board is None:
        raise HTTPException(status_code=404, detail="Board not found")

    updates = data.model_dump(exclude_unset=True)

    for field, value in updates.items():
        setattr(board, field, value)

    db.commit()
    db.refresh(board)

    return board


# Delete a board
@router.delete("/{board_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_board(board_id: int, db: Session = Depends(get_db)):

    board = db.get(Board, board_id)

    if board is None:
        raise HTTPException(status_code=404, detail="Board not found")

    db.delete(board)
    db.commit()


# Create a list inside a board
@router.post(
    "/{board_id}/lists",
    response_model=BoardListResponse,
    status_code=status.HTTP_201_CREATED
)
def create_list(
    board_id: int,
    data: BoardListCreate,
    db: Session = Depends(get_db)
):

    board = db.get(Board, board_id)

    if board is None:
        raise HTTPException(status_code=404, detail="Board not found")

    board_list = BoardList(
        name=data.name,
        position=data.position,
        board_id=board_id
    )

    db.add(board_list)
    db.commit()
    db.refresh(board_list)

    return board_list


# Get all lists of a board
@router.get("/{board_id}/lists", response_model=list[BoardListResponse])
def get_board_lists(board_id: int, db: Session = Depends(get_db)):

    board = db.get(Board, board_id)

    if board is None:
        raise HTTPException(status_code=404, detail="Board not found")

    return (
        db.query(BoardList)
        .filter(BoardList.board_id == board_id)
        .order_by(BoardList.position.asc(), BoardList.id.asc())
        .all()
    )

# Generate AI summary for a board
@router.get("/{board_id}/summary", tags=["AI Summary"])
def get_board_summary(
    board_id: int,
    db: Session = Depends(get_db)
):
    board = db.get(Board, board_id)

    if board is None:
        raise HTTPException(
            status_code=404,
            detail="Board not found"
        )

    lists = (
        db.query(BoardList)
        .filter(BoardList.board_id == board_id)
        .order_by(BoardList.position.asc())
        .all()
    )

    try:
        summary = generate_board_summary(board, lists)

        return {
            "board_id": board.id,
            "board_name": board.name,
            "summary": summary
        }

    except ValueError as exc:
        raise HTTPException(
            status_code=503,
            detail=str(exc)
        )

    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail=f"AI summary generation failed: {str(exc)}"
        )
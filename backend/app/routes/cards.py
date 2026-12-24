
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import BoardList, Card
from app.schemas.card import (
    CardCreate,
    CardUpdate,
    CardMove,
    CardResponse
)


router = APIRouter(prefix="/api", tags=["Cards"])


# Create a card inside a list
@router.post(
    "/lists/{list_id}/cards",
    response_model=CardResponse,
    status_code=status.HTTP_201_CREATED
)
def create_card(
    list_id: int,
    data: CardCreate,
    db: Session = Depends(get_db)
):

    board_list = db.get(BoardList, list_id)

    if board_list is None:
        raise HTTPException(status_code=404, detail="List not found")

    card = Card(
        title=data.title,
        description=data.description,
        priority=data.priority,
        due_date=data.due_date,
        position=data.position,
        list_id=list_id
    )

    db.add(card)
    db.commit()
    db.refresh(card)

    return card


# Get all cards of a list
@router.get(
    "/lists/{list_id}/cards",
    response_model=list[CardResponse]
)
def get_cards(
    list_id: int,
    db: Session = Depends(get_db)
):

    board_list = db.get(BoardList, list_id)

    if board_list is None:
        raise HTTPException(status_code=404, detail="List not found")

    return (
        db.query(Card)
        .filter(Card.list_id == list_id)
        .order_by(Card.position.asc(), Card.id.asc())
        .all()
    )


# Get one card
@router.get("/cards/{card_id}", response_model=CardResponse)
def get_card(
    card_id: int,
    db: Session = Depends(get_db)
):

    card = db.get(Card, card_id)

    if card is None:
        raise HTTPException(status_code=404, detail="Card not found")

    return card


# Update card details
@router.put("/cards/{card_id}", response_model=CardResponse)
def update_card(
    card_id: int,
    data: CardUpdate,
    db: Session = Depends(get_db)
):

    card = db.get(Card, card_id)

    if card is None:
        raise HTTPException(status_code=404, detail="Card not found")

    updates = data.model_dump(exclude_unset=True)

    for field, value in updates.items():
        setattr(card, field, value)

    db.commit()
    db.refresh(card)

    return card


# Delete a card
@router.delete(
    "/cards/{card_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_card(
    card_id: int,
    db: Session = Depends(get_db)
):

    card = db.get(Card, card_id)

    if card is None:
        raise HTTPException(status_code=404, detail="Card not found")

    db.delete(card)
    db.commit()



# Move and reorder a card
@router.patch(
    "/cards/{card_id}/move",
    response_model=CardResponse
)
def move_card(
    card_id: int,
    data: CardMove,
    db: Session = Depends(get_db)
):
    card = db.get(Card, card_id)

    if card is None:
        raise HTTPException(
            status_code=404,
            detail="Card not found"
        )

    target_list = db.get(BoardList, data.target_list_id)

    if target_list is None:
        raise HTTPException(
            status_code=404,
            detail="Target list not found"
        )

    source_list_id = card.list_id

    if source_list_id == data.target_list_id:
        cards = (
            db.query(Card)
            .filter(Card.list_id == source_list_id)
            .order_by(Card.position.asc(), Card.id.asc())
            .all()
        )

        cards = [item for item in cards if item.id != card.id]

        new_position = max(0, min(data.position, len(cards)))
        cards.insert(new_position, card)

        for index, item in enumerate(cards):
            item.position = index

    else:
        source_cards = (
            db.query(Card)
            .filter(Card.list_id == source_list_id)
            .order_by(Card.position.asc(), Card.id.asc())
            .all()
        )

        target_cards = (
            db.query(Card)
            .filter(Card.list_id == data.target_list_id)
            .order_by(Card.position.asc(), Card.id.asc())
            .all()
        )

        source_cards = [
            item for item in source_cards
            if item.id != card.id
        ]

        new_position = max(
            0,
            min(data.position, len(target_cards))
        )

        target_cards.insert(new_position, card)

        for index, item in enumerate(source_cards):
            item.position = index

        for index, item in enumerate(target_cards):
            item.list_id = data.target_list_id
            item.position = index

    db.commit()
    db.refresh(card)

    return card
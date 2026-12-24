
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.detail || `API request failed: ${response.status}`
    );
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export async function getBoards() {
  return request("/api/boards/");
}

export async function getBoardData(boardId) {
  const board = await request(`/api/boards/${boardId}`);
  const lists = await request(`/api/boards/${boardId}/lists`);

  const listsWithCards = await Promise.all(
    lists.map(async (list) => {
      const cards = await request(`/api/lists/${list.id}/cards`);

      return {
        ...list,
        cards,
      };
    })
  );

  return {
    ...board,
    lists: listsWithCards,
  };
}

export async function createBoard(data) {
  return request("/api/boards/", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function createList(boardId, data) {
  return request(`/api/boards/${boardId}/lists`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function createCard(listId, data) {
  return request(`/api/lists/${listId}/cards`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateCard(cardId, data) {
  return request(`/api/cards/${cardId}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function deleteCard(cardId) {
  return request(`/api/cards/${cardId}`, {
    method: "DELETE",
  });
}

export async function moveCard(cardId, data) {
  return request(`/api/cards/${cardId}/move`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}
export async function getBoardSummary(boardId) {
  return request(`/api/boards/${boardId}/summary`);
}
export async function updateBoard(boardId, data) {
  return request(`/api/boards/${boardId}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function deleteBoard(boardId) {
  return request(`/api/boards/${boardId}`, {
    method: "DELETE",
  });
}
export async function updateList(listId, data) {
  return request(`/api/lists/${listId}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function deleteList(listId) {
  return request(`/api/lists/${listId}`, {
    method: "DELETE",
  });
}
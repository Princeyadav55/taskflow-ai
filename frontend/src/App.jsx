
import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  DndContext,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useDroppable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";

import {
  LayoutDashboard,
  Plus,
  Search,
  Bell,
  Settings,
  CalendarDays,
  Sparkles,
  Circle,
  PanelLeftClose,
  Pencil,
  Trash2,
  X,
  GripVertical,
} from "lucide-react";

import {
  getBoards,
  getBoardData,
  createBoard,
  updateBoard,
  deleteBoard,
  createList,
  updateList,
  deleteList,
  createCard,
  updateCard,
  deleteCard,
  moveCard,
  getBoardSummary,
} from "./services/api";
import "./App.css";


function SortableTaskCard({ card, list, onEdit, onDelete }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: `card-${card.id}`,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <article
      ref={setNodeRef}
      style={style}
      className="task-card"
    >
      <div className="task-card-top">
        <span className={`priority ${card.priority.toLowerCase()}`}>
          {card.priority}
        </span>

        <div className="card-actions">
          <button
            type="button"
            className="icon-button drag-handle"
            aria-label="Drag task"
            {...attributes}
            {...listeners}
          >
            <GripVertical size={17} />
          </button>

          <button
            type="button"
            className="icon-button"
            onClick={() => onEdit(list, card)}
            aria-label="Edit task"
          >
            <Pencil size={15} />
          </button>

          <button
            type="button"
            className="icon-button"
            onClick={() => onDelete(card.id)}
            aria-label="Delete task"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      <h4>{card.title}</h4>
      <p>{card.description || "No description"}</p>

      <div className="task-card-footer">
        <span>
          <CalendarDays size={14} />
          {card.due_date || "No due date"}
        </span>
        <div className="mini-avatar">P</div>
      </div>
    </article>
  );
}


function DroppableBoardColumn({
  list,
  onCreate,
  onEdit,
  onDelete,
  onRenameList,
  onDeleteList,
  listActionLoading,
  search,
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `list-${list.id}`,
  });

  const visibleCards = list.cards.filter((card) =>
    card.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <section
      ref={setNodeRef}
      className={`board-column ${isOver ? "column-drag-over" : ""}`}
    >
      <div className="column-heading">
        <div className="column-title">
          <span
            className={`status-dot ${
              list.name === "To Do"
                ? "blue"
                : list.name === "In Progress"
                  ? "orange"
                  : "green"
            }`}
          />
          <h3>{list.name}</h3>
          <span className="task-count">{list.cards.length}</span>
        </div>

        <div className="list-management-actions">
  <button
    type="button"
    className="secondary-button"
    onClick={() => onRenameList(list)}
    disabled={listActionLoading}
  >
    Rename
  </button>

  <button
    type="button"
    className="secondary-button"
    onClick={() => onDeleteList(list)}
    disabled={listActionLoading}
  >
    Delete
  </button>

  <button
    type="button"
    className="icon-button"
    onClick={() => onCreate(list.id)}
    aria-label={`Add task to ${list.name}`}
  >
    <Plus size={18} />
  </button>
</div>
      </div>

      <SortableContext
        items={visibleCards.map((card) => `card-${card.id}`)}
        strategy={verticalListSortingStrategy}
      >
        <div className="card-list">
          {visibleCards.map((card) => (
            <SortableTaskCard
              key={card.id}
              card={card}
              list={list}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}

          {visibleCards.length === 0 && (
            <div className="empty-column">
              <Circle size={22} />
              <span>
                {search ? "No matching tasks" : "No tasks yet"}
              </span>
            </div>
          )}
        </div>
      </SortableContext>

      <button
        className="add-card-button"
        onClick={() => onCreate(list.id)}
      >
        <Plus size={16} />
        Add a card
      </button>
    </section>
  );
}


function App() {
  const [board, setBoard] = useState(null);
  const [boards, setBoards] = useState([]);
const [selectedBoardId, setSelectedBoardId] = useState(null);

const [showBoardForm, setShowBoardForm] = useState(false);
const [editingBoard, setEditingBoard] = useState(null);
const [boardName, setBoardName] = useState("");
const [boardDescription, setBoardDescription] = useState("");
  const [lists, setLists] = useState([]);
  const [listActionLoading, setListActionLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showSummary, setShowSummary] = useState(false);
  const [summary, setSummary] = useState("");
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryError, setSummaryError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingCard, setEditingCard] = useState(null);
  const [activeList, setActiveList] = useState("");

  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newPriority, setNewPriority] = useState("Medium");
  const [newDueDate, setNewDueDate] = useState("");

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    })
  );

  async function loadBoard(boardId = selectedBoardId) {
  try {
    setError("");
    setLoading(true);

    const allBoards = await getBoards();
    setBoards(allBoards);

    if (!allBoards.length) {
      setBoard(null);
      setLists([]);
      setSelectedBoardId(null);
      setError("No board found. Please create a board first.");
      return;
    }

    const targetBoardId =
      boardId && allBoards.some((item) => item.id === Number(boardId))
        ? Number(boardId)
        : board?.id && allBoards.some((item) => item.id === board.id)
          ? board.id
          : allBoards[0].id;

    const boardData = await getBoardData(targetBoardId);

    setBoard(boardData);
    setLists(boardData.lists);
    setSelectedBoardId(boardData.id);

    setShowSummary(false);
    setSummary("");
    setSearch("");
  } catch (err) {
    setError(err.message || "Unable to load project data.");
  } finally {
    setLoading(false);
  }
}

async function handleBoardChange(event) {
  const boardId = Number(event.target.value);

  if (!boardId) return;

  await loadBoard(boardId);
}

  function openCreateBoardForm() {
    setEditingBoard(null);
    setBoardName("");
    setBoardDescription("");
    setShowBoardForm(true);
  }

  function openEditBoardForm() {
    if (!board) return;
    setEditingBoard(board);
    setBoardName(board.name);
    setBoardDescription(board.description || "");
    setShowBoardForm(true);
  }

  async function handleBoardSubmit(event) {
    event.preventDefault();
    const name = boardName.trim();

    if (!name) {
      setError("Board name is required.");
      return;
    }

    try {
      setError("");
      const payload = {
        name,
        description: boardDescription.trim() || null,
      };

      if (editingBoard) {
        await updateBoard(editingBoard.id, payload);
        setShowBoardForm(false);
        await loadBoard(editingBoard.id);
      } else {
        const newBoard = await createBoard(payload);
        setShowBoardForm(false);
        await loadBoard(newBoard.id);
      }
    } catch (err) {
      setError(err.message || "Unable to save board.");
    }
  }

  async function handleDeleteBoard() {
    if (!board) return;

    const confirmed = window.confirm(
      `Delete "${board.name}"? Its lists and cards may also be deleted.`
    );
    if (!confirmed) return;

    try {
      setError("");
      await deleteBoard(board.id);
      setBoard(null);
      setLists([]);
      setSelectedBoardId(null);
      await loadBoard(null);
    } catch (err) {
      setError(
        err.message ||
          "Unable to delete board. Check whether its lists and cards can be deleted."
      );
    }
  }
/*function openCreateBoardForm() {
  setEditingBoard(null);
  setBoardName("");
  setBoardDescription("");
  setShowBoardForm(true);
}

function openEditBoardForm() {
  setEditingBoard(board);
  setBoardName(board.name);
  setBoardDescription(board.description || "");
  setShowBoardForm(true);
}

async function handleBoardSubmit(event) {
  event.preventDefault();

  try {
    setError("");

    const payload = {
      name: boardName.trim(),
      description: boardDescription.trim() || null,
    };

    if (editingBoard) {
      await updateBoard(editingBoard.id, payload);
      setShowBoardForm(false);
      await loadBoard(editingBoard.id);
    } else {
      const newBoard = await createBoard(payload);
      setShowBoardForm(false);
      await loadBoard(newBoard.id);
    }
  } catch (err) {
    setError(err.message || "Unable to save board.");
  }
}

async function handleDeleteBoard() {
  if (!board) return;

  const confirmed = window.confirm(
    `Delete "${board.name}"? This may also remove its lists and cards.`
  );

  if (!confirmed) return;

  try {
    setError("");
    await deleteBoard(board.id);
    setBoard(null);
    setLists([]);
    setSelectedBoardId(null);
    await loadBoard(null);
  } catch (err) {
    setError(err.message || "Unable to delete board.");
  }
}*/


async function handleCreateList() {
  if (!board?.id || listActionLoading) return;

  const name = window.prompt("Enter new list name:");
  if (!name || !name.trim()) return;

  try {
    setListActionLoading(true);
    setError("");

    await createList(board.id, { name: name.trim() });
    await loadBoard(board.id);
  } catch (err) {
    setError(err.message || "Unable to create list.");
  } finally {
    setListActionLoading(false);
  }
}

async function handleRenameList(list) {
  if (listActionLoading) return;

  const name = window.prompt("Enter new list name:", list.name);
  if (!name || !name.trim() || name.trim() === list.name) return;

  try {
    setListActionLoading(true);
    setError("");

    await updateList(list.id, { name: name.trim() });
    await loadBoard(board.id);
  } catch (err) {
    setError(err.message || "Unable to rename list.");
  } finally {
    setListActionLoading(false);
  }
}

async function handleDeleteList(list) {
  if (listActionLoading) return;

  const confirmed = window.confirm(
    `Delete the "${list.name}" list and all its cards?`
  );

  if (!confirmed) return;

  try {
    setListActionLoading(true);
    setError("");

    await deleteList(list.id);
    await loadBoard(board.id);
  } catch (err) {
    setError(err.message || "Unable to delete list.");
  } finally {
    setListActionLoading(false);
  }
}


  async function handleGenerateSummary() {  
  if (!board?.id) return;

  try {
    setSummary("");
    setSummaryError("");
    setSummaryLoading(true);
    setShowSummary(true);

    const result = await getBoardSummary(board.id);

    setSummary(result.summary || "No summary was returned.");
  } catch (err) {
    setSummaryError(
      err.message || "Unable to generate AI summary. Please try again."
    );
  } finally {
    setSummaryLoading(false);
  }
}

  useEffect(() => {
    loadBoard();
  }, []);

  function openCreateForm(listId) {
    setEditingCard(null);
    setActiveList(String(listId));
    setNewTitle("");
    setNewDescription("");
    setNewPriority("Medium");
    setNewDueDate("");
    setShowForm(true);
  }

  function openEditForm(list, card) {
    setEditingCard(card);
    setActiveList(String(list.id));
    setNewTitle(card.title);
    setNewDescription(card.description || "");
    setNewPriority(card.priority);
    setNewDueDate(card.due_date || "");
    setShowForm(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      setError("");

      const payload = {
        title: newTitle.trim(),
        description: newDescription.trim() || null,
        priority: newPriority,
        due_date: newDueDate || null,
      };

      if (editingCard) {
        await updateCard(editingCard.id, payload);

        if (Number(activeList) !== editingCard.list_id) {
          await moveCard(editingCard.id, {
            target_list_id: Number(activeList),
            position: 0,
          });
        }
      } else {
        await createCard(Number(activeList), payload);
      }

      setShowForm(false);
      setEditingCard(null);
      await loadBoard();
    } catch (err) {
      setError(err.message || "Unable to save task.");
    }
  }

  async function handleDelete(cardId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    try {
      setError("");
      await deleteCard(cardId);
      await loadBoard();
    } catch (err) {
      setError(err.message || "Unable to delete task.");
    }
  }

  async function handleDragEnd(event) {
    const { active, over } = event;

    if (!over) return;

    const cardId = Number(String(active.id).replace("card-", ""));
    const overId = String(over.id);

    const sourceList = lists.find((list) =>
      list.cards.some((card) => card.id === cardId)
    );

    if (!sourceList) return;

    let targetList;
    let targetPosition;

    if (overId.startsWith("list-")) {
      const targetListId = Number(overId.replace("list-", ""));
      targetList = lists.find((list) => list.id === targetListId);
      targetPosition = targetList?.cards.length ?? 0;
    } else if (overId.startsWith("card-")) {
      const overCardId = Number(overId.replace("card-", ""));

      targetList = lists.find((list) =>
        list.cards.some((card) => card.id === overCardId)
      );

      if (!targetList) return;

      targetPosition = targetList.cards.findIndex(
        (card) => card.id === overCardId
      );
    }

    if (!targetList) return;

    if (
      sourceList.id === targetList.id &&
      sourceList.cards.length === 1 &&
      sourceList.cards[0].id === cardId
    ) {
      return;
    }

    if (
      sourceList.id === targetList.id &&
      overId === `card-${cardId}`
    ) {
      return;
    }

    try {
      setError("");

      await moveCard(cardId, {
        target_list_id: targetList.id,
        position: targetPosition,
      });

      await loadBoard();
    } catch (err) {
      setError(err.message || "Unable to move task.");
      await loadBoard();
    }
  }

  const totalCards = lists.reduce(
    (total, list) => total + list.cards.length,
    0
  );

  const completedCards =
    lists.find((list) => list.name === "Done")?.cards.length || 0;

  const inProgressCards =
    lists.find((list) => list.name === "In Progress")?.cards.length || 0;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <LayoutDashboard size={23} />
          </div>
          <span>
            TaskFlow<span className="brand-ai">.AI</span>
          </span>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <button className="nav-item active">
          <LayoutDashboard size={19} />
          <span>My Boards</span>
        </button>

        <button className="nav-item">
          <Circle size={19} />
          <span>My Tasks</span>
        </button>

        <button className="nav-item">
          <CalendarDays size={19} />
          <span>Calendar</span>
        </button>

        <div className="sidebar-bottom">
          <button className="nav-item">
            <Settings size={19} />
            <span>Settings</span>
          </button>

          <div className="profile">
            <div className="avatar">P</div>
            <div>
              <strong>Prince Yadav</strong>
              <small>Workspace Owner</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            <PanelLeftClose size={19} />
            <span>Workspace</span>
            <span className="slash">/</span>
            <strong>My Boards</strong>
          </div>

          <div className="topbar-actions">
            <button className="icon-button" aria-label="Notifications">
              <Bell size={19} />
            </button>
            <div className="avatar">P</div>
          </div>
        </header>

        <section className="dashboard">
          {loading && (
            <p className="loading-message">Loading your project data...</p>
          )}

          {error && (
            <div className="error-message">
              {error}
              <button className="icon-button" onClick={loadBoard}>
                Retry
              </button>
            </div>
          )}

          {!loading && !board && (
            <div className="empty-board-state">
              <h2>No project boards yet</h2>
              <p>Create a board to start organizing your tasks.</p>
              <button
                type="button"
                className="primary-button"
                onClick={openCreateBoardForm}
              >
                <Plus size={17} /> Create Board
              </button>
            </div>
          )}

          {!loading && board && (
            <>
              <div className="page-heading">
                <div>
                  <div className="eyebrow">PROJECT WORKSPACE</div>

                  <select
                    className="board-selector"
                    value={selectedBoardId || ""}
                    onChange={handleBoardChange}
                    aria-label="Select project board"
                  >
                    {boards.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>

                  <p>
                    {board.description ||
                      "Manage your project's tasks and track progress."}
                  </p>

                  <div className="board-management-actions">
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={openEditBoardForm}
                    >
                      <Pencil size={15} /> Edit Board
                    </button>

                    <button
                      type="button"
                      className="secondary-button"
                      onClick={handleDeleteBoard}
                    >
                      <Trash2 size={15} /> Delete Board
                    </button>

                    <button
                      type="button"
                      className="primary-button"
                      onClick={openCreateBoardForm}
                    >
                      <Plus size={16} /> New Board
                    </button>
                  </div>
                </div>

                <button
                  className="primary-button"
                  onClick={() => openCreateForm(lists[0]?.id)}
                  disabled={!lists.length}
                >
                  <Plus size={18} />
                  Add Task
                </button>
              </div>

              <div className="stats-grid">
                <div className="stat-card">
                  <span>Total Tasks</span>
                  <strong>{totalCards}</strong>
                  <small>Across all lists</small>
                </div>

                <div className="stat-card">
                  <span>Completed</span>
                  <strong>{completedCards}</strong>
                  <small>Tasks finished</small>
                </div>

                <div className="stat-card">
                  <span>In Progress</span>
                  <strong>{inProgressCards}</strong>
                  <small>Currently active</small>
                </div>
              </div>

              <div className="board-toolbar">
                <div>
                  <h2>Project Board</h2>
                  <span className="board-subtitle">
                    Organize and track your work
                  </span>
                </div>

                <div className="toolbar-right">
                  <div className="search-box">
                    <Search size={17} />
                    <input
                      placeholder="Search tasks..."
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                    />
                  </div>

                  <button
  className="ai-button"
  onClick={handleGenerateSummary}
  disabled={summaryLoading}
>
  <Sparkles size={17} />
  {summaryLoading ? "Generating..." : "AI Summary"}
</button>
                </div>
              </div>

              <div className="list-toolbar">
  <button
    type="button"
    className="primary-button"
    onClick={handleCreateList}
    disabled={listActionLoading}
  >
    <Plus size={17} />
    {listActionLoading ? "Please wait..." : "Add List"}
  </button>
</div>

<DndContext
  sensors={sensors}
  collisionDetection={closestCorners}
  onDragEnd={handleDragEnd}
>
  <div className="board-columns">
                  {lists.map((list) => (
                  <DroppableBoardColumn
  key={list.id}
  list={list}
  search={search}
  onCreate={openCreateForm}
  onEdit={openEditForm}
  onDelete={handleDelete}
  onRenameList={handleRenameList}
  onDeleteList={handleDeleteList}
  listActionLoading={listActionLoading}
/>
                  ))}
                </div>
              </DndContext>
            </>
          )}
        </section>
      </main>

      {showBoardForm && (
        <div
          className="modal-backdrop"
          onClick={() => setShowBoardForm(false)}
        >
          <form
            className="task-modal"
            onSubmit={handleBoardSubmit}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-title-row">
              <h2>{editingBoard ? "Edit Board" : "Create New Board"}</h2>
              <button
                type="button"
                className="icon-button"
                onClick={() => setShowBoardForm(false)}
                aria-label="Close board form"
              >
                <X size={19} />
              </button>
            </div>

            <p>
              {editingBoard
                ? "Update your project board details."
                : "Create a new project workspace."}
            </p>

            <label>Board name</label>
            <input
              value={boardName}
              onChange={(event) => setBoardName(event.target.value)}
              placeholder="Enter board name"
              maxLength={150}
              required
            />

            <label>Description</label>
            <textarea
              value={boardDescription}
              onChange={(event) => setBoardDescription(event.target.value)}
              placeholder="Describe your project"
              maxLength={500}
            />

            <div className="modal-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setShowBoardForm(false)}
              >
                Cancel
              </button>
              <button type="submit" className="primary-button">
                {editingBoard ? "Save Changes" : "Create Board"}
              </button>
            </div>
          </form>
        </div>
      )}

      {showSummary && (
  <div
    className="modal-backdrop"
    onClick={() => setShowSummary(false)}
  >
    <div
      className="task-modal ai-summary-modal"
      onClick={(event) => event.stopPropagation()}
    >
      <div className="modal-title-row">
        <h2>
          <Sparkles size={20} />
          AI Board Summary
        </h2>

        <button
          type="button"
          className="icon-button"
          onClick={() => setShowSummary(false)}
          aria-label="Close summary"
        >
          <X size={19} />
        </button>
      </div>

      <p>
        AI-powered analysis of your {board?.name} project board.
      </p>

      {summaryLoading && (
        <div className="loading-message">
          <Sparkles size={20} />
          Generating your project summary...
        </div>
      )}

      {summaryError && (
        <div className="error-message">
          {summaryError}
        </div>
      )}

      {summary && !summaryLoading && (
        <div className="ai-summary-content">
  <ReactMarkdown remarkPlugins={[remarkGfm]}>
    {summary}
  </ReactMarkdown>
</div>
      )}

      <div className="modal-actions">
        <button
          type="button"
          className="secondary-button"
          onClick={() => setShowSummary(false)}
        >
          Close
        </button>

        <button
          type="button"
          className="primary-button"
          onClick={handleGenerateSummary}
          disabled={summaryLoading}
        >
          <Sparkles size={16} />
          Regenerate
        </button>
      </div>
    </div>
  </div>
)}

      {showForm && (
        <div className="modal-backdrop">
          <form className="task-modal" onSubmit={handleSubmit}>
            <div className="modal-title-row">
              <h2>{editingCard ? "Edit Task" : "Create a new task"}</h2>
              <button
                type="button"
                className="icon-button"
                onClick={() => setShowForm(false)}
                aria-label="Close"
              >
                <X size={19} />
              </button>
            </div>

            <p>
              {editingCard
                ? "Update your task details."
                : "Add a task to your project board."}
            </p>

            <label>Task title</label>
            <input
              value={newTitle}
              onChange={(event) => setNewTitle(event.target.value)}
              placeholder="Enter task title"
              required
            />

            <label>Description</label>
            <textarea
              value={newDescription}
              onChange={(event) => setNewDescription(event.target.value)}
              placeholder="Describe the task"
            />

            <label>List</label>
            <select
              value={activeList}
              onChange={(event) => setActiveList(event.target.value)}
              required
            >
              {lists.map((list) => (
                <option key={list.id} value={String(list.id)}>
                  {list.name}
                </option>
              ))}
            </select>

            <label>Priority</label>
            <select
              value={newPriority}
              onChange={(event) => setNewPriority(event.target.value)}
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>

            <label>Due date</label>
            <input
              type="date"
              value={newDueDate}
              onChange={(event) => setNewDueDate(event.target.value)}
            />

            <div className="modal-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>

              <button type="submit" className="primary-button">
                {editingCard ? "Save Changes" : "Create Task"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default App;
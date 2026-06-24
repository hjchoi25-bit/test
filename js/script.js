/* script.js */
const STORAGE_KEY = 'trelloCloneState_v1';
const app = document.getElementById('app');
const toastContainer = document.getElementById('toastContainer');
const overlay = document.getElementById('loadingOverlay');
const modalBackdrop = document.getElementById('modalBackdrop');
const modal = document.getElementById('detailModal');
const confirmDialog = document.getElementById('confirmDialog');
const confirmMessage = document.getElementById('confirmMessage');
const confirmCancel = document.getElementById('confirmCancel');
const confirmAccept = document.getElementById('confirmAccept');

const defaultState = {
    currentUser: null,
    theme: 'light',
    selectedWorkspaceId: 'workspace-1',
    selectedBoardId: 'board-1',
    boards: [
        {
            id: 'board-1',
            workspaceId: 'workspace-1',
            title: 'Product Launch Sprint',
            description: '프로젝트 런칭을 위한 스프린트 플래닝과 실행',
            favorite: true,
            updatedAt: '2026-06-20T10:10:00Z',
            lists: [
                { id: 'list-1', title: 'Backlog', order: 0 },
                { id: 'list-2', title: 'To Do', order: 1 },
                { id: 'list-3', title: 'In Progress', order: 2 },
                { id: 'list-4', title: 'Review', order: 3 },
                { id: 'list-5', title: 'Done', order: 4 }
            ],
            cards: [
                { id: 'card-1', listId: 'list-1', title: '사용자 여정 맵 작성', priority: 'High', assignee: '민지', dueDate: '2026-06-28', checklist: [ { id: 'check-1', label: '페르소나 업데이트', done: true }, { id: 'check-2', label: '터치포인트 정리', done: false } ], comments: [ { id: 'comment-1', author: '윤호', text: '디자인 시스템 스타일 가이드를 반영해주세요.' } ] },
                { id: 'card-2', listId: 'list-2', title: '기능 우선순위 도출', priority: 'Medium', assignee: '지현', dueDate: '2026-06-25', checklist: [ { id: 'check-3', label: 'MVP 기능 목록 작성', done: true }, { id: 'check-4', label: '기술 검토', done: false } ], comments: [ { id: 'comment-2', author: '수민', text: '팀 리뷰 후 수정사항 반영해야 합니다.' } ] },
                { id: 'card-3', listId: 'list-3', title: '칸반 보드 UI 컴포넌트 개발', priority: 'High', assignee: '민수', dueDate: '2026-06-24', checklist: [ { id: 'check-5', label: '드래그 앤 드롭 동작', done: true }, { id: 'check-6', label: '모달 레이아웃', done: false } ], comments: [ { id: 'comment-3', author: '지원', text: '우선순위 색상을 더 강하게 노출하면 좋겠어요.' } ] },
                { id: 'card-4', listId: 'list-4', title: 'QA 체크리스트 검토', priority: 'Low', assignee: '현우', dueDate: '2026-06-27', checklist: [ { id: 'check-7', label: '접근성 테스트', done: false }, { id: 'check-8', label: '반응형 검증', done: true } ], comments: [] },
                { id: 'card-5', listId: 'list-5', title: '팀 킥오프 회의 정리', priority: 'Medium', assignee: '지연', dueDate: '2026-06-23', checklist: [ { id: 'check-9', label: '회의록 공유', done: true } ], comments: [ { id: 'comment-4', author: '태훈', text: '다음 회의 일정은 금요일로 잡겠습니다.' } ] }
            ]
        },
        {
            id: 'board-2',
            workspaceId: 'workspace-2',
            title: '마케팅 캠페인 계획',
            description: '브랜드 확장을 위한 디지털 마케팅 캠페인',
            favorite: false,
            updatedAt: '2026-06-21T08:40:00Z',
            lists: [
                { id: 'list-6', title: 'Backlog', order: 0 },
                { id: 'list-7', title: 'To Do', order: 1 },
                { id: 'list-8', title: 'In Progress', order: 2 },
                { id: 'list-9', title: 'Review', order: 3 },
                { id: 'list-10', title: 'Done', order: 4 }
            ],
            cards: []
        }
    ],
    workspaces: [
        { id: 'workspace-1', name: 'Product Team', recent: true },
        { id: 'workspace-2', name: 'Marketing Team', recent: false },
        { id: 'workspace-3', name: 'Design Ops', recent: false }
    ]
};

let state = loadState();
let confirmAction = null;
let activeCard = null;
let dragContext = null;

function loadState() {
    const persisted = localStorage.getItem(STORAGE_KEY);
    if (persisted) {
        try {
            const parsed = JSON.parse(persisted);
            return { ...defaultState, ...parsed };
        } catch (err) {
            console.warn('저장된 상태를 로드할 수 없습니다.', err);
            return { ...defaultState };
        }
    }
    return { ...defaultState };
}

function saveState() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        showToast('변경 내용이 저장되었습니다.', '저장 성공');
    } catch (err) {
        showError('로컬 저장소에 기록할 수 없습니다. 브라우저 설정을 확인하세요.');
    }
}

function setTheme(theme) {
    document.documentElement.dataset.theme = theme;
    state.theme = theme;
    saveState();
}

function setScreen(screenId) {
    document.querySelectorAll('.screen').forEach((screen) => {
        screen.classList.toggle('active', screen.id === screenId);
    });
}

function openLoading() {
    overlay.classList.add('active');
}

function closeLoading() {
    overlay.classList.remove('active');
}

function showToast(message, title = '알림') {
    const toast = document.createElement('article');
    toast.className = 'toast';
    toast.innerHTML = `<strong>${title}</strong><small>${message}</small>`;
    toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
}

function showError(message) {
    const errorBlock = document.createElement('div');
    errorBlock.className = 'error-state card';
    errorBlock.innerHTML = `<strong>문제가 발생했습니다.</strong><p>${message}</p>`;
    app.prepend(errorBlock);
    setTimeout(() => errorBlock.remove(), 4200);
}

function confirmActionDialog(message, action) {
    confirmMessage.textContent = message;
    confirmDialog.style.display = 'grid';
    confirmAction = action;
}

function closeConfirmDialog() {
    confirmDialog.style.display = 'none';
    confirmAction = null;
}

function getBoard(boardId = state.selectedBoardId) {
    return state.boards.find((board) => board.id === boardId);
}

function getWorkspace(workspaceId = state.selectedWorkspaceId) {
    return state.workspaces.find((workspace) => workspace.id === workspaceId);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' });
}

function getPriorityClass(priority) {
    return {
        High: 'priority-high',
        Medium: 'priority-medium',
        Low: 'priority-low'
    }[priority] || 'priority-medium';
}

function renderLoginScreen() {
    setScreen('loginScreen');
    document.getElementById('loginForm').reset();
}

function renderWorkspaceScreen() {
    setScreen('workspaceScreen');
    const workspaceList = document.getElementById('workspaceList');
    workspaceList.innerHTML = state.workspaces.map((workspace) => {
        const active = workspace.id === state.selectedWorkspaceId ? 'active' : '';
        return `<li><button class="${active}" data-workspace-id="${workspace.id}"><span class="icon">🏢</span><span>${workspace.name}</span><span class="chip">${workspace.recent ? '최근' : '워크스페이스'}</span></button></li>`;
    }).join('');

    document.getElementById('recentBoards').innerHTML = state.boards
        .filter((board) => board.workspaceId === state.selectedWorkspaceId)
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
        .slice(0, 3)
        .map((board) => `<li><button type="button" data-board-id="${board.id}"><strong>${board.title}</strong><span>${formatDate(board.updatedAt)} 수정됨</span></button></li>`)
        .join('') || '<li class="empty-state">최근 프로젝트가 없습니다. 새 보드를 만들어보세요.</li>';
}

function renderBoardListScreen() {
    setScreen('boardListScreen');
    const boardGrid = document.getElementById('boardGrid');
    const query = document.getElementById('boardSearch').value.trim().toLowerCase();

    const filtered = state.boards
        .filter((board) => board.workspaceId === state.selectedWorkspaceId)
        .filter((board) => board.title.toLowerCase().includes(query) || board.description.toLowerCase().includes(query));

    boardGrid.innerHTML = filtered.map((board) => {
        return `<article class="card board-card" data-board-id="${board.id}">
            <div>
                <div class="badge-pill">${board.favorite ? '즐겨찾기' : '일반'}</div>
                <h3 class="board-title">${board.title}</h3>
                <p class="board-meta">${board.description}</p>
            </div>
            <div class="board-meta">
                <span>${formatDate(board.updatedAt)} 업데이트</span>
                <span class="status-pill ${board.favorite ? 'success' : 'warning'}">${board.favorite ? '우선순위' : '기본'}</span>
            </div>
        </article>`;
    }).join('') || '<div class="empty-state"><strong>보드가 없습니다.</strong><p>새 보드를 만들어 프로젝트를 시작하세요.</p></div>';
}

function renderKanbanScreen() {
    setScreen('kanbanScreen');
    const board = getBoard();
    const lists = [...board.lists].sort((a, b) => a.order - b.order);
    document.getElementById('boardTitle').textContent = board.title;
    document.getElementById('boardDescription').textContent = board.description;
    document.getElementById('boardMeta').innerHTML = `<span class="badge-pill">${lists.length} 리스트</span> <span class="badge-pill">${board.cards.length} 카드</span>`;

    const statuses = {
        backlog: board.cards.filter((card) => card.listId === board.lists[0].id).length,
        todo: board.cards.filter((card) => card.listId === board.lists[1].id).length,
        progress: board.cards.filter((card) => card.listId === board.lists[2].id).length,
        review: board.cards.filter((card) => card.listId === board.lists[3].id).length,
        done: board.cards.filter((card) => card.listId === board.lists[4].id).length
    };

    document.getElementById('statusRow').innerHTML = `
        <article class="status-card"><strong>${statuses.backlog}</strong>대기 중</article>
        <article class="status-card"><strong>${statuses.todo}</strong>할 일</article>
        <article class="status-card"><strong>${statuses.progress}</strong>진행 중</article>
        <article class="status-card"><strong>${statuses.review}</strong>리뷰</article>
        <article class="status-card"><strong>${statuses.done}</strong>완료</article>
    `;

    document.getElementById('kanbanBoard').innerHTML = lists.map((list) => {
        const cards = board.cards.filter((card) => card.listId === list.id);
        return `<section class="kanban-column" data-list-id="${list.id}">
            <header class="kanban-column-header">
                <div>
                    <h3>${list.title}</h3>
                    <span class="chip">${cards.length}개</span>
                </div>
                <div class="column-actions">
                    <button type="button" class="edit-list" title="리스트 이름 수정">✏️</button>
                    <button type="button" class="delete-list" title="리스트 삭제">🗑️</button>
                </div>
            </header>
            <div class="card-list" data-list-id="${list.id}">
                ${cards.map((card) => `
                    <article class="task-card" draggable="true" data-card-id="${card.id}" tabindex="0">
                        <div class="task-title">${card.title}</div>
                        <div class="task-meta">
                            <span>${card.assignee}</span>
                            <span>${formatDate(card.dueDate)}</span>
                        </div>
                        <div class="task-meta">
                            <span class="priority-pill ${getPriorityClass(card.priority)}">${card.priority}</span>
                            <span class="avatars">${card.assignee.slice(0, 1)}</span>
                        </div>
                    </article>
                `).join('')}
                ${cards.length === 0 ? '<div class="list-empty">카드가 없습니다. 새 카드를 추가해보세요.</div>' : ''}
            </div>
            <div class="card-actions" style="padding:1rem;">
                <button class="button-secondary add-card" type="button">카드 추가</button>
            </div>
        </section>`;
    }).join('');
}

function openCardModal(cardId) {
    const board = getBoard();
    activeCard = board.cards.find((card) => card.id === cardId);
    if (!activeCard) return;
    document.getElementById('modalTitle').textContent = activeCard.title;
    document.getElementById('detailTitle').value = activeCard.title;
    document.getElementById('detailDescription').value = activeCard.description || '';
    document.getElementById('detailAssignee').value = activeCard.assignee;
    document.getElementById('detailDueDate').value = activeCard.dueDate;
    document.getElementById('detailPriority').value = activeCard.priority;
    document.getElementById('detailChecklist').innerHTML = activeCard.checklist.map((item) => `
        <label class="checklist-item ${item.done ? 'completed' : ''}">
            <input type="checkbox" data-check-id="${item.id}" ${item.done ? 'checked' : ''}>
            <span>${item.label}</span>
        </label>
    `).join('');
    document.getElementById('detailComments').innerHTML = activeCard.comments.map((comment) => `
        <article class="comment-item">
            <div class="avatar">${comment.author.slice(0, 1)}</div>
            <div>
                <strong>${comment.author}</strong>
                <p>${comment.text}</p>
            </div>
        </article>
    `).join('') || '<p>댓글이 없습니다. 팀과 빠르게 소통하세요.</p>';
    document.getElementById('newComment').value = '';
    modalBackdrop.classList.add('open');
    modal.classList.add('open');
}

function closeModal() {
    modalBackdrop.classList.remove('open');
    modal.classList.remove('open');
    activeCard = null;
}

function updateCardFromModal() {
    if (!activeCard) return;
    const board = getBoard();
    const card = board.cards.find((item) => item.id === activeCard.id);
    if (!card) return;
    card.title = document.getElementById('detailTitle').value.trim() || card.title;
    card.description = document.getElementById('detailDescription').value.trim();
    card.assignee = document.getElementById('detailAssignee').value.trim() || '미정';
    card.dueDate = document.getElementById('detailDueDate').value;
    card.priority = document.getElementById('detailPriority').value;
    card.checklist = Array.from(document.querySelectorAll('#detailChecklist input[type="checkbox"]')).map((checkbox) => {
        const checkId = checkbox.dataset.checkId;
        return { id: checkId, label: checkbox.nextElementSibling.textContent, done: checkbox.checked };
    });
    const newCommentText = document.getElementById('newComment').value.trim();
    if (newCommentText) {
        card.comments.push({ id: `comment-${Date.now()}`, author: state.currentUser || '사용자', text: newCommentText });
    }
    card.updatedAt = new Date().toISOString();
    saveState();
    renderKanbanScreen();
    showToast('카드 내용을 업데이트했습니다.', '카드 수정');
    closeModal();
}

function openLoadingAndPerform(task) {
    openLoading();
    setTimeout(() => {
        try {
            task();
        } catch (err) {
            showError('요청 처리 중 오류가 발생했습니다. 다시 시도해주세요.');
            console.error(err);
        } finally {
            closeLoading();
        }
    }, 320);
}

function handleLogin(event) {
    event.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value.trim();
    if (!email || !password) {
        showError('이메일과 비밀번호를 모두 입력해주세요.');
        return;
    }
    openLoadingAndPerform(() => {
        state.currentUser = email.split('@')[0];
        saveState();
        renderWorkspaceScreen();
        showToast('서비스에 로그인되었습니다.', '환영합니다');
    });
}

function handleLogout() {
    state.currentUser = null;
    saveState();
    renderLoginScreen();
}

function handleSignup() {
    showToast('회원가입은 현재 데모 모드에서 지원되지 않습니다.', '정보');
}

function setWorkspace(workspaceId) {
    state.selectedWorkspaceId = workspaceId;
    saveState();
    renderWorkspaceScreen();
    renderBoardListScreen();
}

function createNewBoard() {
    const title = prompt('새 보드 이름을 입력하세요.', '새 프로젝트 보드');
    if (!title) return;
    const newBoard = {
        id: `board-${Date.now()}`,
        workspaceId: state.selectedWorkspaceId,
        title,
        description: '생성된 새 프로젝트 보드입니다.',
        favorite: false,
        updatedAt: new Date().toISOString(),
        lists: [
            { id: `list-${Date.now()}-1`, title: 'Backlog', order: 0 },
            { id: `list-${Date.now()}-2`, title: 'To Do', order: 1 },
            { id: `list-${Date.now()}-3`, title: 'In Progress', order: 2 },
            { id: `list-${Date.now()}-4`, title: 'Review', order: 3 },
            { id: `list-${Date.now()}-5`, title: 'Done', order: 4 }
        ],
        cards: []
    };
    state.boards.push(newBoard);
    saveState();
    renderBoardListScreen();
    showToast('새 보드가 생성되었습니다.', '보드 추가');
}

function switchBoard(boardId) {
    state.selectedBoardId = boardId;
    saveState();
    renderKanbanScreen();
}

function addList() {
    const board = getBoard();
    const title = prompt('새 리스트 이름을 입력하세요.', '새 리스트');
    if (!title) return;
    board.lists.push({ id: `list-${Date.now()}`, title, order: board.lists.length });
    board.updatedAt = new Date().toISOString();
    saveState();
    renderKanbanScreen();
    showToast('새 리스트가 추가되었습니다.', '리스트 추가');
}

function editListTitle(listId) {
    const board = getBoard();
    const list = board.lists.find((item) => item.id === listId);
    if (!list) return;
    const title = prompt('리스트 이름을 수정하세요.', list.title);
    if (!title) return;
    list.title = title;
    board.updatedAt = new Date().toISOString();
    saveState();
    renderKanbanScreen();
    showToast('리스트 이름이 변경되었습니다.', '리스트 수정');
}

function deleteList(listId) {
    const board = getBoard();
    confirmActionDialog('이 리스트를 삭제하면 내부 카드도 모두 삭제됩니다. 계속하시겠습니까?', () => {
        board.cards = board.cards.filter((card) => card.listId !== listId);
        board.lists = board.lists.filter((item) => item.id !== listId);
        board.lists.forEach((item, index) => item.order = index);
        board.updatedAt = new Date().toISOString();
        saveState();
        renderKanbanScreen();
        showToast('리스트가 삭제되었습니다.', '리스트 삭제');
        closeConfirmDialog();
    });
}

function addCardToList(listId) {
    const board = getBoard();
    const title = prompt('카드 제목을 입력하세요.', '새 업무 카드');
    if (!title) return;
    board.cards.push({
        id: `card-${Date.now()}`,
        listId,
        title,
        description: '',
        assignee: state.currentUser || '팀원',
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
        priority: 'Medium',
        checklist: [],
        comments: []
    });
    board.updatedAt = new Date().toISOString();
    saveState();
    renderKanbanScreen();
    showToast('새 카드가 추가되었습니다.', '카드 추가');
}

function deleteCard(cardId) {
    const board = getBoard();
    confirmActionDialog('이 카드를 완전히 삭제하시겠습니까?', () => {
        board.cards = board.cards.filter((card) => card.id !== cardId);
        board.updatedAt = new Date().toISOString();
        saveState();
        renderKanbanScreen();
        showToast('카드가 삭제되었습니다.', '카드 삭제');
        closeConfirmDialog();
    });
}

function handleDragStart(event) {
    const card = event.target.closest('.task-card');
    if (!card) return;
    dragContext = {
        cardId: card.dataset.cardId,
        sourceListId: card.closest('.card-list').dataset.listId
    };
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', JSON.stringify(dragContext));
    card.classList.add('dragging');
}

function handleDragEnd(event) {
    const card = event.target.closest('.task-card');
    if (card) card.classList.remove('dragging');
}

function handleDragOver(event) {
    event.preventDefault();
    const column = event.currentTarget;
    column.classList.add('dragover');
}

function handleDragLeave(event) {
    event.currentTarget.classList.remove('dragover');
}

function handleDrop(event) {
    event.preventDefault();
    const column = event.currentTarget;
    column.classList.remove('dragover');
    const payload = JSON.parse(event.dataTransfer.getData('text/plain') || '{}');
    if (!payload.cardId || !payload.sourceListId) return;
    const targetListId = column.dataset.listId;
    if (payload.sourceListId === targetListId) return;
    const board = getBoard();
    const card = board.cards.find((item) => item.id === payload.cardId);
    if (!card) return;
    card.listId = targetListId;
    card.updatedAt = new Date().toISOString();
    saveState();
    renderKanbanScreen();
    showToast('카드가 이동되었습니다.', '카드 이동');
}

function attachEventListeners() {
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('signupButton').addEventListener('click', handleSignup);
    document.getElementById('signoutButton').addEventListener('click', handleLogout);
    document.getElementById('workspaceList').addEventListener('click', (event) => {
        const button = event.target.closest('button[data-workspace-id]');
        if (!button) return;
        setWorkspace(button.dataset.workspaceId);
    });
    document.getElementById('workspaceScreen').addEventListener('click', (event) => {
        const button = event.target.closest('button[data-board-id]');
        if (!button) return;
        switchBoard(button.dataset.boardId);
        renderKanbanScreen();
    });
    document.getElementById('boardSearch').addEventListener('input', renderBoardListScreen);
    document.getElementById('createBoardButton').addEventListener('click', createNewBoard);
    document.getElementById('boardGrid').addEventListener('click', (event) => {
        const card = event.target.closest('[data-board-id]');
        if (!card) return;
        state.selectedBoardId = card.dataset.boardId;
        saveState();
        renderKanbanScreen();
    });
    document.getElementById('boardListScreen').addEventListener('click', (event) => {
        const card = event.target.closest('[data-board-id]');
        if (!card) return;
        state.selectedBoardId = card.dataset.boardId;
        saveState();
        renderKanbanScreen();
    });
    document.getElementById('kanbanScreen').addEventListener('click', (event) => {
        const editButton = event.target.closest('.edit-list');
        const deleteButton = event.target.closest('.delete-list');
        const addButton = event.target.closest('.add-card');
        const card = event.target.closest('.task-card');
        if (editButton) {
            const listId = editButton.closest('.kanban-column').dataset.listId;
            editListTitle(listId);
        }
        if (deleteButton) {
            const listId = deleteButton.closest('.kanban-column').dataset.listId;
            deleteList(listId);
        }
        if (addButton) {
            const listId = addButton.closest('.kanban-column').dataset.listId;
            addCardToList(listId);
        }
        if (card) {
            openCardModal(card.dataset.cardId);
        }
    });
    document.getElementById('addListButton').addEventListener('click', addList);
    document.getElementById('modalBackdrop').addEventListener('click', closeModal);
    document.getElementById('modalCloseButton').addEventListener('click', closeModal);
    document.getElementById('modalSaveButton').addEventListener('click', updateCardFromModal);
    document.getElementById('confirmCancel').addEventListener('click', closeConfirmDialog);
    document.getElementById('confirmAccept').addEventListener('click', () => {
        if (typeof confirmAction === 'function') confirmAction();
    });
    document.querySelectorAll('[data-theme-switch]').forEach((button) => {
        button.addEventListener('click', () => setTheme(state.theme === 'dark' ? 'light' : 'dark'));
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && modal.classList.contains('open')) {
            closeModal();
        }
    });
}

function bindDragAndDrop() {
    const board = getBoard();
    if (!board) return;
    document.querySelectorAll('.task-card').forEach((item) => {
        item.addEventListener('dragstart', handleDragStart);
        item.addEventListener('dragend', handleDragEnd);
        item.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') openCardModal(item.dataset.cardId);
        });
    });
    document.querySelectorAll('.card-list').forEach((list) => {
        list.addEventListener('dragover', handleDragOver);
        list.addEventListener('dragleave', handleDragLeave);
        list.addEventListener('drop', handleDrop);
    });
}

function renderAll() {
    document.documentElement.dataset.theme = state.theme;
    if (!state.currentUser) {
        renderLoginScreen();
        return;
    }
    renderWorkspaceScreen();
    renderBoardListScreen();
    renderKanbanScreen();
}

function installBoardRenderHooks() {
    const observe = new MutationObserver(() => bindDragAndDrop());
    observe.observe(document.getElementById('kanbanBoard'), { childList: true, subtree: true });
}

function initApp() {
    attachEventListeners();
    renderAll();
    installBoardRenderHooks();
}

window.addEventListener('DOMContentLoaded', initApp);

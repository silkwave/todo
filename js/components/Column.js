// js/components/Column.js

/**
 * @class ColumnComponent
 * @description 단일 컬럼(Column)을 렌더링하고 컬럼 내 작업 카드(TaskCard)를 관리하며,
 *              컬럼 제목 편집, 작업 추가, 컬럼 삭제 및 드래그 앤 드롭과 같은 사용자 상호작용을 처리하는 UI 컴포넌트.
 */
class ColumnComponent {
    /**
     * @constructor
     * @param {Column} column - 이 컴포넌트가 나타낼 Column 모델 인스턴스.
     * @param {WaveMemoManager} manager - 애플리케이션의 데이터 관리를 위한 WaveMemoManager 인스턴스.
     * @param {WaveMemoBoard} board - 상위 WaveMemoBoard 컴포넌트 인스턴스 (컬럼 재렌더링 등에 사용).
     */
    constructor(column, manager, board) {
        console.log(`[Column] ColumnComponent 생성: "${column.title}" (ID: ${column.id})`);
        this.column = column;
        this.manager = manager;
        this.board = board; // 메인 보드에 대한 참조
        this.taskComponents = new Map(); // TaskCard 인스턴스 저장
        this.element = this.createColumnElement(); // 컬럼의 DOM 요소 생성
        this.isEditingTitle = false; // 제목 편집 모드 상태 추적
        this.addTaskForm = null; // 작업 추가 폼을 저장하기 위한 속성
        this.setupEventListeners(); // 이벤트 리스너 설정
        this.renderTasks(); // 컬럼 내 작업 렌더링
    }

    /**
     * @method createColumnElement
     * @description ColumnComponent의 DOM 요소를 생성합니다.
     * @returns {HTMLElement} 생성된 Column DOM 요소.
     */
    createColumnElement() {
        // 드래그 가능하도록 'draggable' 속성 및 컬럼 ID를 데이터 속성으로 설정
        const columnEl = DomHelper.createElement('div', ['column'], { 'data-column-id': this.column.id, 'draggable': 'true' });
        const header = DomHelper.createElement('div', ['column-header']); // 컬럼 헤더
        const titleEl = DomHelper.createElement('h2', ['column-title'], {}, this.column.title); // 컬럼 제목
        const controlsEl = DomHelper.createElement('div', ['column-controls']); // 컨트롤 버튼들을 담을 컨테이너
        const deleteColumnBtn = DomHelper.createElement('button', ['delete-column-btn'], {}, '✖'); // 컬럼 삭제 버튼
        const addTaskBtn = DomHelper.createElement('button', ['add-task-btn'], {}, '+'); // 작업 추가 버튼
        const tasksContainer = DomHelper.createElement('div', ['tasks-container']); // 작업 카드를 담을 컨테이너

        DomHelper.appendChild(controlsEl, addTaskBtn);
        DomHelper.appendChild(controlsEl, deleteColumnBtn);
        DomHelper.appendChild(header, titleEl);
        DomHelper.appendChild(header, controlsEl);
        DomHelper.appendChild(columnEl, header);
        DomHelper.appendChild(columnEl, tasksContainer);

        return columnEl;
    }

    /**
     * @method setupEventListeners
     * @description ColumnComponent의 주요 이벤트 리스너를 설정합니다 (제목 편집, 작업 추가, 컬럼 삭제, 드래그 앤 드롭).
     */
    setupEventListeners() {
        // 컬럼 제목 더블 클릭 시 편집 모드 진입
        DomHelper.addEventListener(this.element.querySelector('.column-title'), 'dblclick', () => this.enterEditMode());
        // 작업 추가 버튼 클릭 시 새 작업 폼 토글
        DomHelper.addEventListener(this.element.querySelector('.add-task-btn'), 'click', () => this.toggleAddTaskForm());
        // 컬럼 삭제 버튼 클릭 시 컬럼 삭제
        DomHelper.addEventListener(this.element.querySelector('.delete-column-btn'), 'click', () => this.deleteColumn());

        // 작업 드래그 앤 드롭 이벤트 리스너 (tasks-container에 설정)
        const tasksContainer = this.element.querySelector('.tasks-container');
        DomHelper.addEventListener(tasksContainer, 'dragover', this.handleDragOver.bind(this));
        DomHelper.addEventListener(tasksContainer, 'drop', this.handleDrop.bind(this));
        DomHelper.addEventListener(tasksContainer, 'dragleave', this.handleDragLeave.bind(this));

        // 컬럼 드래그 앤 드롭 이벤트 리스너 (컬럼 자체에 설정)
        DomHelper.addEventListener(this.element, 'dragstart', this.handleColumnDragStart.bind(this));
        DomHelper.addEventListener(this.element, 'dragend', this.handleColumnDragEnd.bind(this));
    }

    /**
     * @method deleteColumn
     * @description 확인 대화 상자를 통해 컬럼 삭제를 처리합니다.
     *              컬럼과 해당 컬럼의 모든 작업을 삭제합니다.
     */
    deleteColumn() {
        const message = `"${this.column.title}" 컬럼과 모든 작업을 삭제하시겠습니까?`;
        const onConfirm = () => {
            console.log(`[Column] 컬럼 삭제 요청: "${this.column.title}" (ID: ${this.column.id})`);
            this.manager.deleteColumn(this.column.id);
            this.board.renderColumns();
        };

        const confirmModal = new ConfirmModal(message, onConfirm);
        confirmModal.show();
    }

    /**
     * @method enterEditMode
     * @description 컬럼 제목을 편집 모드로 전환합니다 (텍스트 영역으로 변경).
     */
    enterEditMode() {
        if (this.isEditingTitle) return;
        console.log(`[Column] 제목 편집 모드 진입: "${this.column.title}"`);
        this.isEditingTitle = true;

        const titleEl = this.element.querySelector('.column-title');
        const originalTitle = titleEl.textContent;

        const textarea = DomHelper.createElement('textarea', ['column-title-input'], { 'rows': '2' }, originalTitle);
        titleEl.replaceWith(textarea);
        textarea.focus();
        textarea.select(); // 모든 텍스트 선택

        const saveChanges = () => {
            const newTitle = textarea.value.trim();
            if (newTitle && newTitle !== originalTitle) {
                console.log(`[Column] 제목 변경 사항 저장: "${newTitle}"`);
                this.manager.updateColumnTitle(this.column.id, newTitle); // 매니저를 통해 제목 업데이트
                this.column.title = newTitle; // 로컬 Column 객체 업데이트
            }
            this.exitEditMode(newTitle || originalTitle); // 편집 모드 종료
        };

        DomHelper.addEventListener(textarea, 'blur', saveChanges, { once: true });
        DomHelper.addEventListener(textarea, 'keydown', (e) => {
            if (e.key === 'Escape') {
                console.log(`[Column] 제목 편집 취소`);
                this.exitEditMode(originalTitle); // Esc 키는 원본 내용으로 편집 모드 종료
            }
            // Enter 키의 기본 동작 (새 줄 삽입)을 허용합니다.
        });
    }

    /**
     * @method exitEditMode
     * @description 컬럼 제목의 편집 모드를 종료합니다 (텍스트 영역을 다시 텍스트 내용으로 변경).
     * @param {string} displayTitle - 표시할 최종 제목.
     */
    exitEditMode(displayTitle) {
        console.log(`[Column] 제목 편집 모드 종료`);
        this.isEditingTitle = false;
        const textarea = this.element.querySelector('textarea.column-title-input');
        const titleEl = DomHelper.createElement('h2', ['column-title'], {}, displayTitle);
        textarea.replaceWith(titleEl);
        // 다시 더블 클릭 리스너 연결
        DomHelper.addEventListener(titleEl, 'dblclick', () => this.enterEditMode());
    }

    /**
     * @method promptForNewTask
     * @description 새로운 작업 내용을 입력받아 컬럼에 추가합니다.
     */
    toggleAddTaskForm() {
        if (this.addTaskForm) {
            // 폼이 이미 열려있으면 닫기
            this.addTaskForm.remove();
            this.addTaskForm = null;
            console.log(`[Column] 작업 추가 폼 닫기: "${this.column.title}"`);
        } else {
            // 폼 열기
            console.log(`[Column] 작업 추가 폼 열기: "${this.column.title}"`);
            const form = DomHelper.createElement('div', ['add-task-form']);
            const textarea = DomHelper.createElement('textarea', ['task-edit-textarea'], { 'placeholder': '작업 내용 입력...' });
            const buttonContainer = DomHelper.createElement('div', ['add-task-controls']);
            const saveButton = DomHelper.createElement('button', ['save-task-btn'], {}, 'Save Task');
            const cancelButton = DomHelper.createElement('button', ['cancel-task-btn'], {}, 'Cancel');

            DomHelper.appendChild(buttonContainer, saveButton);
            DomHelper.appendChild(buttonContainer, cancelButton);
            DomHelper.appendChild(form, textarea);
            DomHelper.appendChild(form, buttonContainer);

            this.addTaskForm = form;
            DomHelper.appendChild(this.element, this.addTaskForm);
            textarea.focus();

            // 저장 버튼 이벤트
            DomHelper.addEventListener(saveButton, 'click', () => {
                const content = textarea.value.trim();
                if (content) {
                    console.log(`[Column] 새 작업 추가 요청: "${content}" in Column ${this.column.id}`);
                    const newTask = this.manager.addTask(content, this.column.id);
                    this.renderSingleTask(newTask); // 새 작업만 UI에 추가하여 전체 리렌더링 방지
                    this.manager.saveData();
                }
                // 폼 닫기
                this.toggleAddTaskForm();
            });

            // 취소 버튼 이벤트
            DomHelper.addEventListener(cancelButton, 'click', () => {
                this.toggleAddTaskForm();
            });
        }
    }

    /**
     * @method renderTasks
     * @description 컬럼 내 모든 작업을 다시 렌더링합니다.
     */
    renderTasks() {
        console.log(`[Column] 작업 렌더링: "${this.column.title}" (ID: ${this.column.id})`);
        const tasksContainer = this.element.querySelector('.tasks-container');
        tasksContainer.innerHTML = ''; // 기존 작업 제거

        const tasks = this.manager.getTasksByColumn(this.column.id); // 매니저로부터 작업 목록 가져오기
        tasks.forEach(task => {
            this.renderSingleTask(task); // 각 작업을 렌더링
        });
    }

    /**
     * @method renderSingleTask
     * @description 단일 작업을 TaskCard 컴포넌트로 렌더링하여 컬럼에 추가합니다.
     * @param {Task} task - 렌더링할 Task 모델 인스턴스.
     */
    renderSingleTask(task) {
        const tasksContainer = this.element.querySelector('.tasks-container');
        const taskCard = new TaskCard(task, this.manager); // TaskCard 인스턴스 생성
        this.taskComponents.set(task.id, taskCard); // 맵에 TaskCard 인스턴스 저장
        DomHelper.appendChild(tasksContainer, taskCard.render()); // DOM에 추가
    }

    /**
     * @method updateTaskOrder
     * @description (현재 사용되지 않음 - `board.reRenderColumns`로 대체)
     *              컬럼 내 작업 순서를 UI에 반영합니다.
     * @param {Task[]} updatedTasks - 업데이트된 작업 목록.
     */
    updateTaskOrder(updatedTasks) {
        const tasksContainer = this.element.querySelector('.tasks-container');
        tasksContainer.innerHTML = '';
        updatedTasks.forEach(task => {
            const taskCard = this.taskComponents.get(task.id);
            if (taskCard) {
                DomHelper.appendChild(tasksContainer, taskCard.render());
            } else {
                // 이 경우는 발생하지 않아야 함 (모든 작업이 이미 렌더링된 경우)
                this.renderSingleTask(task);
            }
        });
    }

    /**
     * @method handleDragOver
     * @description 작업 드래그 오버 시 발생하는 이벤트 핸들러.
     * @param {Event} e - 드래그 이벤트 객체.
     */
    handleDragOver(e) {
        e.preventDefault(); // 드롭 허용
        if (e.dataTransfer.types.includes('text/plain')) { // 드래그되는 데이터가 'text/plain' 타입(작업 ID)인 경우
            this.element.classList.add('drag-over'); // 시각적 피드백
            const tasksContainer = this.element.querySelector('.tasks-container');
            const afterElement = this.getDragAfterElement(tasksContainer, e.clientY); // 드롭될 위치 계산
            const draggingTask = document.querySelector('.dragging'); // 드래그 중인 작업 요소

            if (draggingTask) {
                // 드래그 중인 작업을 DOM에 임시로 삽입하여 시각적 위치를 표시
                if (afterElement == null) {
                    DomHelper.appendChild(tasksContainer, draggingTask);
                } else {
                    tasksContainer.insertBefore(draggingTask, afterElement);
                }
            }
        }
    }

    /**
     * @method handleDragLeave
     * @description 작업 드래그 리브 시 발생하는 이벤트 핸들러.
     */
    handleDragLeave() {
        this.element.classList.remove('drag-over'); // 시각적 피드백 제거
    }

    /**
     * @method handleDrop
     * @description 작업 드롭 시 발생하는 이벤트 핸들러.
     * @param {Event} e - 드래그 이벤트 객체.
     */
    handleDrop(e) {
        e.preventDefault();
        this.element.classList.remove('drag-over'); // 시각적 피드백 제거
        const taskId = e.dataTransfer.getData('text/plain'); // 드래그된 작업 ID 가져오기
        console.log(`[Column] 작업 드롭: Task ${taskId} in Column ${this.column.id}`);
        const task = this.manager.getTask(taskId); // 매니저에서 작업 객체 가져오기

        if (task) {
            const oldColumnId = task.columnId; // 작업의 원래 컬럼 ID
            const newColumnId = this.column.id; // 작업이 드롭된 새 컬럼 ID

            const tasksContainer = this.element.querySelector('.tasks-container');
            const newIndex = this.getDropIndex(tasksContainer, e.clientY); // 새 컬럼 내 드롭 인덱스 계산

            this.manager.reorderTask(taskId, newColumnId, newIndex); // 매니저를 통해 작업 재정렬/이동 처리
            
            // 변경 사항을 반영하기 위해 이전 컬럼과 새 컬럼을 다시 렌더링
            this.board.reRenderColumns(oldColumnId, newColumnId);
        }
    }

    /**
     * @method getDragAfterElement
     * @description 주어진 Y 좌표를 기준으로 드래그 중인 요소 다음에 와야 할 DOM 요소를 찾습니다.
     * @param {HTMLElement} container - 검색할 컨테이너 요소.
     * @param {number} y - 마우스의 Y 좌표.
     * @returns {HTMLElement|null} 다음에 와야 할 요소 또는 null.
     */
    getDragAfterElement(container, y) {
        const draggableElements = [...container.querySelectorAll('.task-card:not(.dragging)')];

        return draggableElements.reduce((closest, child) => {
            const box = child.getBoundingClientRect();
            const offset = y - box.top - box.height / 2;
            if (offset < 0 && offset > closest.offset) {
                return { offset: offset, element: child };
            } else {
                return closest;
            }
        }, { offset: -Infinity }).element;
    }

    /**
     * @method getDropIndex
     * @description 주어진 Y 좌표를 기준으로 드롭될 작업의 새 인덱스를 계산합니다.
     * @param {HTMLElement} container - 드롭 컨테이너 요소.
     * @param {number} y - 마우스의 Y 좌표.
     * @returns {number} 드롭될 작업의 0-기반 인덱스.
     */
    getDropIndex(container, y) {
        const draggableElements = [...container.querySelectorAll('.task-card:not(.dragging)')];
        let newIndex = draggableElements.length; // 기본값은 맨 끝

        for (let i = 0; i < draggableElements.length; i++) {
            const box = draggableElements[i].getBoundingClientRect();
            const mid = box.top + box.height / 2;
            if (y < mid) {
                newIndex = i;
                break;
            }
        }
        return newIndex;
    }

    /**
     * @method handleColumnDragStart
     * @description 컬럼 드래그 시작 시 발생하는 이벤트 핸들러.
     * @param {Event} e - 드래그 이벤트 객체.
     */
    handleColumnDragStart(e) {
        console.log(`[Column] 컬럼 드래그 시작: "${this.column.title}"`);
        e.stopPropagation(); // 부모 보드가 컬럼 드래그로 처리하는 것을 방지
        this.element.classList.add('dragging-column'); // 드래그 중인 컬럼 시각적 표시
        e.dataTransfer.setData('text/column-id', this.column.id); // 드래그 데이터로 컬럼 ID 설정
        e.dataTransfer.effectAllowed = 'move'; // 드래그 효과를 '이동'으로 설정
    }

    /**
     * @method handleColumnDragEnd
     * @description 컬럼 드래그 종료 시 발생하는 이벤트 핸들러.
     */
    handleColumnDragEnd() {
        console.log(`[Column] 컬럼 드래그 종료: "${this.column.title}"`);
        this.element.classList.remove('dragging-column'); // 시각적 표시 제거
    }

    /**
     * @method render
     * @description ColumnComponent의 최상위 DOM 요소를 반환합니다.
     * @returns {HTMLElement} Column의 DOM 요소.
     */
    render() {
        return this.element;
    }
}
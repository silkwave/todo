// js/components/WaveMemoBoard.js

/**
 * @class WaveMemoBoard
 * @description WaveMemo 보드 애플리케이션의 최상위 UI 컴포넌트.
 *              전체 보드를 렌더링하고, 컬럼들을 관리하며, 컬럼 추가 및 드래그 앤 드롭을 처리합니다.
 */
class WaveMemoBoard {
    /**
     * @constructor
     * @param {WaveMemoManager} manager - 애플리케이션의 데이터 관리를 위한 WaveMemoManager 인스턴스.
     * @param {string} appRootId - 애플리케이션이 마운트될 DOM 요소의 ID.
     */
    constructor(manager, appRootId) {
        console.log('[Board] WaveMemoBoard가 생성되었습니다.');
        this.manager = manager;
        this.appRoot = DomHelper.findElement(`#${appRootId}`); // 애플리케이션의 루트 DOM 요소
        this.columnComponents = new Map(); // ColumnComponent 인스턴스 저장
        this.boardElement = this.createBoardElement(); // 보드의 DOM 요소 생성
        this.setupEventListeners(); // 이벤트 리스너 설정
        this.renderBoard(); // 보드 렌더링 시작
    }

    /**
     * @method createBoardElement
     * @description 보드 컴포넌트의 기본 DOM 구조를 생성합니다.
     * @returns {HTMLElement} 생성된 보드 DOM 요소.
     */
    createBoardElement() {
        console.log('[Board] 보드 DOM 요소를 생성합니다.');
        const board = DomHelper.createElement('div', ['wavememo-board']); // 전체 보드 컨테이너
        const columnsContainer = DomHelper.createElement('div', ['columns-container']); // 컬럼들을 담을 컨테이너
        const addColumnBtn = DomHelper.createElement('button', ['add-column-btn'], {}, '+ Add Column'); // 컬럼 추가 버튼
        DomHelper.appendChild(board, columnsContainer);
        DomHelper.appendChild(board, addColumnBtn);
        return board;
    }

    /**
     * @method setupEventListeners
     * @description 보드의 주요 이벤트 리스너를 설정합니다 (컬럼 추가, 컬럼 드래그 앤 드롭).
     */
    setupEventListeners() {
        console.log('[Board] 보드 이벤트 리스너를 설정합니다.');
        // 컬럼 추가 버튼 클릭 시 새 컬럼 프롬프트
        DomHelper.addEventListener(this.boardElement.querySelector('.add-column-btn'), 'click', () => this.promptForNewColumn());

        const columnsContainer = this.boardElement.querySelector('.columns-container');
        // 컬럼 드래그 앤 드롭 이벤트 리스너 (columnsContainer에 설정)
        DomHelper.addEventListener(columnsContainer, 'dragover', this.handleColumnDragOver.bind(this));
        DomHelper.addEventListener(columnsContainer, 'drop', this.handleColumnDrop.bind(this));
        DomHelper.addEventListener(columnsContainer, 'dragleave', this.handleColumnDragLeave.bind(this));
    }

    /**
     * @method promptForNewColumn
     * @description 새로운 컬럼 내용을 입력받아 보드에 추가합니다.
     */
    promptForNewColumn() {
        const title = prompt('컬럼 제목을 입력하세요:'); // 새 컬럼 제목 프롬프트
        if (title) {
            console.log(`[Board] 새 컬럼 추가: "${title}"`);
            const newColumn = this.manager.addColumn(title); // 매니저를 통해 컬럼 추가
            this.renderSingleColumn(newColumn); // 새 컬럼을 UI에 렌더링
            this.manager.saveData(); // 데이터 저장
        }
    }

    /**
     * @method renderBoard
     * @description 애플리케이션의 루트 DOM 요소에 보드 UI를 렌더링합니다.
     */
    renderBoard() {
        console.log('[Board] 보드 전체를 렌더링합니다.');
        this.appRoot.innerHTML = ''; // 이전 내용 지우기
        DomHelper.appendChild(this.appRoot, this.boardElement); // 보드 요소를 루트에 추가
        this.renderColumns(); // 컬럼 렌더링
    }

    /**
     * @method renderColumns
     * @description 모든 컬럼을 다시 렌더링합니다.
     *              기존 컬럼 요소를 지우고 매니저의 최신 데이터를 기반으로 컬럼들을 다시 그립니다.
     */
    renderColumns() {
        console.log('[Board] 모든 컬럼을 다시 렌더링합니다.');
        const columnsContainer = this.boardElement.querySelector('.columns-container');
        columnsContainer.innerHTML = ''; // 기존 컬럼 요소 모두 제거

        const columns = this.manager.getColumns(); // 매니저로부터 정렬된 컬럼 목록 가져오기
        columns.forEach(column => {
            let columnComponent = this.columnComponents.get(column.id);
            if (!columnComponent) {
                // 새로운 ColumnComponent 인스턴스 생성 시 `this` (WaveMemoBoard 인스턴스) 전달
                columnComponent = new ColumnComponent(column, this.manager, this);
                this.columnComponents.set(column.id, columnComponent);
            }
            DomHelper.appendChild(columnsContainer, columnComponent.render()); // DOM에 컬럼 추가
        });
    }

    /**
     * @method reRenderColumns
     * @description 지정된 ID를 가진 컬럼(들)의 작업을 다시 렌더링합니다.
     *              작업 드래그 앤 드롭 시, 원본 컬럼과 대상 컬럼의 UI를 동기화하는 데 사용됩니다.
     * @param {string} oldColumnId - 작업이 이동된 원본 컬럼의 ID.
     * @param {string} newColumnId - 작업이 이동된 대상 컬럼의 ID.
     */
    reRenderColumns(oldColumnId, newColumnId) {
        console.log(`[Board] 컬럼 UI 업데이트: Old: ${oldColumnId}, New: ${newColumnId}`);
        const oldColumnComp = this.columnComponents.get(oldColumnId);
        if (oldColumnComp) {
            oldColumnComp.renderTasks(); // 원본 컬럼의 작업들을 다시 렌더링
        }

        const newColumnComp = this.columnComponents.get(newColumnId);
        // 새 컬럼과 원본 컬럼이 다른 경우에만 새 컬럼의 작업을 다시 렌더링
        if (newColumnComp && oldColumnId !== newColumnId) {
            newColumnComp.renderTasks(); // 대상 컬럼의 작업들을 다시 렌더링
        }
    }

    /**
     * @method renderSingleColumn
     * @description 단일 컬럼을 ColumnComponent로 렌더링하여 보드에 추가합니다.
     * @param {Column} column - 렌더링할 Column 모델 인스턴스.
     */
    renderSingleColumn(column) {
        console.log(`[Board] 단일 컬럼 렌더링: "${column.title}" (ID: ${column.id})`);
        let columnComponent = this.columnComponents.get(column.id);
        if (!columnComponent) {
            // 새로운 ColumnComponent 인스턴스 생성 시 `this` (WaveMemoBoard 인스턴스) 전달
            columnComponent = new ColumnComponent(column, this.manager, this);
            this.columnComponents.set(column.id, columnComponent);
        }
        const columnsContainer = this.boardElement.querySelector('.columns-container');
        DomHelper.appendChild(columnsContainer, columnComponent.render());
    }

    /**
     * @method handleColumnDragOver
     * @description 컬럼 드래그 오버 시 발생하는 이벤트 핸들러.
     *              드래그 중인 컬럼을 시각적으로 이동시켜 드롭 위치를 미리 보여줍니다.
     * @param {Event} e - 드래그 이벤트 객체.
     */
    handleColumnDragOver(e) {
        e.preventDefault();
        // 'dragging-column' 클래스는 ColumnComponent가 드래그 시작 시 추가합니다.
        const draggingColumn = document.querySelector('.dragging-column');

        if (draggingColumn) {
            const columnsContainer = this.boardElement.querySelector('.columns-container');
            const afterElement = this.getDragAfterColumn(columnsContainer, e.clientX); // 드롭될 위치 계산

            // 드래그 중인 컬럼을 DOM에 임시로 삽입하여 시각적 위치를 표시
            if (afterElement == null) {
                DomHelper.appendChild(columnsContainer, draggingColumn);
            } else {
                columnsContainer.insertBefore(draggingColumn, afterElement);
            }
        }
    }

    /**
     * @method handleColumnDrop
     * @description 컬럼 드롭 시 발생하는 이벤트 핸들러.
     * @param {Event} e - 드래그 이벤트 객체.
     */
    handleColumnDrop(e) {
        e.preventDefault();
        const draggingColumnId = e.dataTransfer.getData('text/column-id'); // 드래그된 컬럼 ID 가져오기
        console.log(`[Board] 컬럼 드롭: ID ${draggingColumnId}`);
        const draggingColumnElement = document.querySelector(`[data-column-id="${draggingColumnId}"]`);

        if (draggingColumnId && draggingColumnElement) {
            const columnsContainer = this.boardElement.querySelector('.columns-container');
            // 드래그 중인 컬럼을 제외한 모든 컬럼 요소 가져오기
            const columnElements = [...columnsContainer.querySelectorAll('.column:not(.dragging-column)')];
            const afterElement = this.getDragAfterColumn(columnsContainer, e.clientX); // 드롭 위치 계산

            // 새 컬럼의 인덱스 결정
            const newIndex = afterElement == null
                ? columnElements.length // 맨 끝에 드롭
                : [...columnsContainer.children].indexOf(afterElement);

            this.manager.reorderColumn(draggingColumnId, newIndex); // 매니저를 통해 컬럼 순서 업데이트
            this.renderColumns(); // 새 순서를 반영하기 위해 모든 컬럼 다시 렌더링
        }
    }

    /**
     * @method handleColumnDragLeave
     * @description 컬럼 드래그 리브 시 발생하는 이벤트 핸들러.
     *              (현재는 특별한 시각적 피드백 제거 로직 없음)
     */
    handleColumnDragLeave(e) {
        // 드래그 오버가 배치 처리를 담당하므로, 특별한 시각적 피드백 제거는 필요 없음
    }

    /**
     * @method getDragAfterColumn
     * @description 주어진 X 좌표를 기준으로 드래그 중인 컬럼 다음에 와야 할 DOM 요소를 찾습니다.
     * @param {HTMLElement} container - 검색할 컨테이너 요소.
     * @param {number} x - 마우스의 X 좌표.
     * @returns {HTMLElement|null} 다음에 와야 할 요소 또는 null.
     */
    getDragAfterColumn(container, x) {
        const draggableColumns = [...container.querySelectorAll('.column:not(.dragging-column)')];

        return draggableColumns.reduce((closest, child) => {
            const box = child.getBoundingClientRect();
            const offset = x - box.left - box.width / 2;
            if (offset < 0 && offset > closest.offset) {
                return { offset: offset, element: child };
            } else {
                return closest;
            }
        }, { offset: -Infinity }).element;
    }
}

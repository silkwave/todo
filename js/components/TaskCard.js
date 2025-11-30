// js/components/TaskCard.js

/**
 * @class TaskCard
 * @description 개별 작업 항목(Task)을 시각적으로 표현하고 사용자 상호작용을 처리하는 UI 컴포넌트.
 *              작업 내용 편집, 삭제, 드래그 앤 드롭 기능을 제공합니다.
 */
class TaskCard {
    /**
     * @constructor
     * @param {Task} task - 이 카드에 표시될 Task 모델 인스턴스.
     * @param {WaveMemoManager} manager - 애플리케이션의 데이터 관리를 위한 WaveMemoManager 인스턴스.
     */
    constructor(task, manager) {
        console.log(`[TaskCard] TaskCard 생성: "${task.content.substring(0, 20)}..." (ID: ${task.id})`);
        this.task = task;
        this.manager = manager;
        this.element = this.createTaskCardElement(); // TaskCard의 DOM 요소 생성
        this.isEditing = false; // 편집 모드 상태 추적
        this.setupEventListeners(); // 이벤트 리스너 설정
    }

    /**
     * @method createTaskCardElement
     * @description TaskCard 컴포넌트의 DOM 요소를 생성합니다.
     * @returns {HTMLElement} 생성된 TaskCard DOM 요소.
     */
    createTaskCardElement() {
        // 드래그 가능하도록 'draggable' 속성 및 작업 ID를 데이터 속성으로 설정
        const card = DomHelper.createElement('div', ['task-card'], { 'draggable': 'true', 'data-task-id': this.task.id });
        const content = DomHelper.createElement('div', ['task-content'], {}, this.task.content);
        const deleteButton = DomHelper.createElement('button', ['delete-task-btn'], {}, '✖'); // 삭제 버튼

        DomHelper.appendChild(card, content);
        DomHelper.appendChild(card, deleteButton);

        return card;
    }

    /**
     * @method setupEventListeners
     * @description TaskCard의 주요 이벤트 리스너를 설정합니다 (편집, 삭제, 드래그 앤 드롭).
     */
    setupEventListeners() {
        // Task 내용 더블 클릭 시 편집 모드 진입
        DomHelper.addEventListener(this.element.querySelector('.task-content'), 'dblclick', () => this.enterEditMode());
        // 삭제 버튼 클릭 시 작업 삭제
        DomHelper.addEventListener(this.element.querySelector('.delete-task-btn'), 'click', () => this.deleteTask());

        // 드래그 앤 드롭 이벤트 리스너
        DomHelper.addEventListener(this.element, 'dragstart', this.handleDragStart.bind(this));
        DomHelper.addEventListener(this.element, 'dragend', this.handleDragEnd.bind(this));
    }

    /**
     * @method enterEditMode
     * @description TaskCard를 편집 모드로 전환합니다 (텍스트 영역으로 변경).
     */
    enterEditMode() {
        if (this.isEditing) return; // 이미 편집 중이면 무시
        console.log(`[TaskCard] 편집 모드 진입: ID ${this.task.id}`);
        this.isEditing = true;

        const contentElement = this.element.querySelector('.task-content');
        const originalContent = contentElement.textContent;

        const textarea = DomHelper.createElement('textarea', ['task-edit-textarea'], { 'rows': '3' }, originalContent);
        contentElement.replaceWith(textarea); // 기존 내용 요소를 텍스트 영역으로 교체
        textarea.focus(); // 텍스트 영역에 포커스
        textarea.select(); // 텍스트 영역의 모든 텍스트 선택

        // 변경 사항 저장 함수
        const saveChanges = () => {
            const newContent = textarea.value.trim();
            if (newContent && newContent !== originalContent) {
                console.log(`[TaskCard] 내용 변경 사항 저장: ID ${this.task.id}`);
                this.manager.updateTaskContent(this.task.id, newContent); // 매니저를 통해 내용 업데이트
                this.task.content = newContent; // 로컬 Task 객체 업데이트
            }
            this.exitEditMode(newContent || originalContent); // 편집 모드 종료
        };

        // 텍스트 영역에서 포커스를 잃었을 때 변경 사항 저장
        DomHelper.addEventListener(textarea, 'blur', saveChanges, { once: true });
        // 키보드 이벤트 처리 (Esc 키로 취소)
        DomHelper.addEventListener(textarea, 'keydown', (e) => {
            if (e.key === 'Escape') {
                console.log(`[TaskCard] 내용 편집 취소: ID ${this.task.id}`);
                this.exitEditMode(originalContent); // Esc 키는 원본 내용으로 편집 모드 종료
            }
            // Enter 키의 기본 동작 (새 줄 삽입)을 허용합니다.
        });
    }

    /**
     * @method exitEditMode
     * @description TaskCard의 편집 모드를 종료합니다 (텍스트 영역을 다시 텍스트 내용으로 변경).
     * @param {string} displayContent - 표시할 최종 내용.
     */
    exitEditMode(displayContent) {
        console.log(`[TaskCard] 편집 모드 종료: ID ${this.task.id}`);
        this.isEditing = false;
        const textarea = this.element.querySelector('.task-edit-textarea');
        const content = DomHelper.createElement('div', ['task-content'], {}, displayContent);
        textarea.replaceWith(content); // 텍스트 영역을 다시 내용 요소를 교체
        // 다시 더블 클릭 리스너 연결
        DomHelper.addEventListener(content, 'dblclick', () => this.enterEditMode());
    }

    /**
     * @method deleteTask
     * @description 확인 대화 상자를 통해 작업 삭제를 처리합니다.
     */
    deleteTask() {
        const message = '이 작업을 삭제하시겠습니까?';
        const onConfirm = () => {
            console.log(`[TaskCard] 작업 삭제 요청: ID ${this.task.id}`);
            this.manager.deleteTask(this.task.id);
            this.element.remove();
        };

        const confirmModal = new ConfirmModal(message, onConfirm);
        confirmModal.show();
    }

    /**
     * @method handleDragStart
     * @description 드래그 시작 시 발생하는 이벤트 핸들러.
     * @param {Event} e - 드래그 이벤트 객체.
     */
    handleDragStart(e) {
        console.log(`[TaskCard] 드래그 시작: ID ${this.task.id}`);
        e.stopPropagation(); // 컬럼이 동시에 드래그되는 것을 방지
        this.element.classList.add('dragging'); // 드래그 중인 요소를 시각적으로 표시
        e.dataTransfer.setData('text/plain', this.task.id); // 드래그 데이터로 작업 ID 설정
        e.dataTransfer.effectAllowed = 'move'; // 드래그 효과를 '이동'으로 설정
    }

    /**
     * @method handleDragEnd
     * @description 드래그 종료 시 발생하는 이벤트 핸들러.
     */
    handleDragEnd() {
        console.log(`[TaskCard] 드래그 종료: ID ${this.task.id}`);
        this.element.classList.remove('dragging'); // 시각적 표시 제거
    }

    /**
     * @method render
     * @description TaskCard 컴포넌트의 최상위 DOM 요소를 반환합니다.
     * @returns {HTMLElement} TaskCard의 DOM 요소.
     */
    render() {
        return this.element;
    }
}

// js/managers/WaveMemoManager.js

/**
 * @class WaveMemoManager
 * @description WaveMemo 보드 애플리케이션의 핵심 로직과 데이터 관리를 담당하는 클래스.
 *              컬럼과 작업 데이터의 초기화, 저장, 생성, 업데이트, 삭제 및 순서 변경을 처리합니다.
 *              LocalStorage를 사용하여 데이터를 영구적으로 저장합니다.
 */
class WaveMemoManager {
    /**
     * @constructor
     * @description 컬럼 및 작업 배열을 초기화하고, 저장된 데이터를 로드하거나 기본 데이터를 설정합니다.
     */
    constructor() {
        console.log('[Manager] WaveMemoManager가 생성되었습니다.');
        this.columns = []; // 모든 컬럼 데이터를 저장하는 배열
        this.tasks = [];   // 모든 작업 데이터를 저장하는 배열
        this.initData();   // 데이터 초기화
    }

    /**
     * @method initData
     * @description LocalStorage에서 컬럼과 작업 데이터를 로드하거나,
     *              저장된 데이터가 없는 경우 기본 컬럼과 샘플 작업을 생성합니다.
     */
    initData() {
        console.log('[Manager] 데이터 초기화를 시작합니다...');
        const storedColumns = localStorage.getItem('waveMemoColumns');
        const storedTasks = localStorage.getItem('waveMemoTasks');

        if (storedColumns) {
            this.columns = JSON.parse(storedColumns).map(colData => Column.fromJSON(colData));
            console.log('[Manager] LocalStorage에서 컬럼 데이터를 로드했습니다.', this.columns);
        } else {
            console.log('[Manager] LocalStorage에 컬럼 데이터가 없습니다. 기본 컬럼을 생성합니다.');
            // 저장된 컬럼이 없는 경우 기본 컬럼 초기화
            this.addColumn('Todo');
            this.addColumn('In Progress');
            this.addColumn('Done');
        }

        if (storedTasks) {
            this.tasks = JSON.parse(storedTasks).map(taskData => Task.fromJSON(taskData));
            console.log('[Manager] LocalStorage에서 작업 데이터를 로드했습니다.', this.tasks);
        } else {
            console.log('[Manager] LocalStorage에 작업 데이터가 없습니다. 샘플 작업을 생성합니다.');
            // 저장된 작업이 없는 경우 샘플 작업 추가
            if (this.columns.length > 0) {
                this.addTask('Learn Vanilla JS', this.columns[0].id);
                this.addTask('Build WaveMemo Board', this.columns[0].id);
                this.addTask('Plan feature roadmap', this.columns[1].id);
                this.addTask('Write documentation', this.columns[2].id);
            }
        }
        this.saveData(); // 초기화된 데이터를 LocalStorage에 저장
    }

    /**
     * @method saveData
     * @description 현재 컬럼과 작업 데이터를 LocalStorage에 JSON 문자열로 저장합니다.
     */
    saveData() {
        console.log('[Manager] 데이터를 LocalStorage에 저장합니다.');
        localStorage.setItem('waveMemoColumns', JSON.stringify(this.columns));
        localStorage.setItem('waveMemoTasks', JSON.stringify(this.tasks));
    }

    // --- 컬럼 관리 (Column Management) ---

    /**
     * @method addColumn
     * @description 새로운 컬럼을 추가합니다.
     * @param {string} title - 새 컬럼의 제목.
     * @returns {Column} 새로 생성된 Column 인스턴스.
     */
    addColumn(title) {
        const newColumn = new Column(title, null, this.columns.length);
        console.log(`[Manager] 컬럼 추가: "${title}" (ID: ${newColumn.id})`);
        this.columns.push(newColumn);
        this.saveData();
        return newColumn;
    }

    /**
     * @method updateColumnTitle
     * @description 지정된 ID의 컬럼 제목을 업데이트합니다.
     * @param {string} columnId - 업데이트할 컬럼의 ID.
     * @param {string} newTitle - 새로운 제목.
     * @returns {boolean} 업데이트 성공 여부.
     */
    updateColumnTitle(columnId, newTitle) {
        const column = this.columns.find(col => col.id === columnId);
        if (column) {
            console.log(`[Manager] 컬럼 제목 업데이트: ID ${columnId} -> "${newTitle}"`);
            column.updateTitle(newTitle);
            this.saveData();
            return true;
        }
        return false;
    }

    /**
     * @method deleteColumn
     * @description 지정된 ID의 컬럼과 해당 컬럼에 속한 모든 작업을 삭제합니다.
     * @param {string} columnId - 삭제할 컬럼의 ID.
     * @returns {boolean} 삭제 성공 여부.
     */
    deleteColumn(columnId) {
        console.log(`[Manager] 컬럼 삭제: ID ${columnId}`);
        this.columns = this.columns.filter(col => col.id !== columnId);
        // 이 컬럼에 연결된 모든 작업도 삭제
        this.tasks = this.tasks.filter(task => task.columnId !== columnId);
        this.saveData();
        return true;
    }

    /**
     * @method getColumn
     * @description 지정된 ID의 컬럼을 찾습니다.
     * @param {string} columnId - 찾을 컬럼의 ID.
     * @returns {Column|undefined} 찾은 Column 인스턴스 또는 undefined.
     */
    getColumn(columnId) {
        return this.columns.find(col => col.id === columnId);
    }

    /**
     * @method getColumns
     * @description 모든 컬럼을 순서에 따라 정렬하여 반환합니다.
     * @returns {Column[]} 정렬된 Column 인스턴스 배열.
     */
    getColumns() {
        // 순서(order)에 따라 정렬된 컬럼을 반환
        return [...this.columns].sort((a, b) => a.order - b.order);
    }

    // --- 작업 관리 (Task Management) ---

    /**
     * @method addTask
     * @description 지정된 컬럼에 새로운 작업을 추가합니다.
     * @param {string} content - 새 작업의 내용.
     * @param {string} columnId - 작업을 추가할 컬럼의 ID.
     * @returns {Task} 새로 생성된 Task 인스턴스.
     */
    addTask(content, columnId) {
        const tasksInColumn = this.getTasksByColumn(columnId);
        const newOrder = tasksInColumn.length > 0 ? Math.max(...tasksInColumn.map(t => t.order)) + 1 : 0;
        const newTask = new Task(content, columnId, null, newOrder);
        console.log(`[Manager] 작업 추가: "${content}" in Column ${columnId}`);
        this.tasks.push(newTask);
        this.saveData();
        return newTask;
    }

    /**
     * @method updateTaskContent
     * @description 지정된 ID의 작업 내용을 업데이트합니다.
     * @param {string} taskId - 업데이트할 작업의 ID.
     * @param {string} newContent - 새로운 작업 내용.
     * @returns {boolean} 업데이트 성공 여부.
     */
    updateTaskContent(taskId, newContent) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            console.log(`[Manager] 작업 내용 업데이트: ID ${taskId} -> "${newContent}"`);
            task.updateContent(newContent);
            this.saveData();
            return true;
        }
        return false;
    }

    /**
     * @method deleteTask
     * @description 지정된 ID의 작업을 삭제합니다.
     * @param {string} taskId - 삭제할 작업의 ID.
     * @returns {boolean} 삭제 성공 여부.
     */
    deleteTask(taskId) {
        console.log(`[Manager] 작업 삭제: ID ${taskId}`);
        this.tasks = this.tasks.filter(task => task.id !== taskId);
        this.saveData();
        return true;
    }

    /**
     * @method getTask
     * @description 지정된 ID의 작업을 찾습니다.
     * @param {string} taskId - 찾을 작업의 ID.
     * @returns {Task|undefined} 찾은 Task 인스턴스 또는 undefined.
     */
    getTask(taskId) {
        return this.tasks.find(t => t.id === taskId);
    }

    /**
     * @method getTasksByColumn
     * @description 지정된 컬럼에 속한 모든 작업을 순서에 따라 정렬하여 반환합니다.
     * @param {string} columnId - 작업을 찾을 컬럼의 ID.
     * @returns {Task[]} 정렬된 Task 인스턴스 배열.
     */
    getTasksByColumn(columnId) {
        return [...this.tasks].filter(task => task.columnId === columnId).sort((a, b) => a.order - b.order);
    }

    // --- 드래그 앤 드롭 로직 (Drag and Drop Logic) ---

    /**
     * @method reorderTask
     * @description 작업을 동일한 컬럼 내에서 재정렬하거나 다른 컬럼으로 이동합니다.
     * @param {string} taskId - 드래그된 작업의 ID.
     * @param {string} newColumnId - 대상 컬럼의 ID.
     * @param {number} newIndex - 새 컬럼 내 작업의 새 0-기반 인덱스.
     * @returns {boolean} 작업 재정렬 또는 이동 성공 여부.
     */
    reorderTask(taskId, newColumnId, newIndex) {
        const task = this.getTask(taskId);
        if (!task) {
            console.error(`[Manager] reorderTask: Task not found with ID ${taskId}`);
            return false;
        }

        const oldColumnId = task.columnId;
        console.log(`[Manager] 작업 재정렬/이동: Task ${taskId} from Column ${oldColumnId} to Column ${newColumnId} at index ${newIndex}`);

        // 1. 작업의 컬럼 ID 업데이트
        task.updateColumn(newColumnId);

        // 2. 대상 컬럼의 작업 목록 처리
        // 새 컬럼에 속해야 하는 모든 작업을 가져옵니다 (방금 이동한 작업은 제외).
        const newColumnTasks = this.tasks.filter(t => t.columnId === newColumnId && t.id !== taskId);
        
        // 이동한 작업을 새 위치에 삽입
        newColumnTasks.splice(newIndex, 0, task);
        
        // 새 컬럼의 모든 작업에 대해 'order' 속성을 다시 할당
        newColumnTasks.forEach((t, i) => t.updateOrder(i));

        // 3. 원본 컬럼의 작업 목록 처리 (다른 컬럼으로 이동한 경우)
        if (oldColumnId !== newColumnId) {
            const oldColumnTasks = this.tasks.filter(t => t.columnId === oldColumnId);
            // 원본 컬럼에 남아 있는 모든 작업에 대해 'order' 속성을 다시 할당
            oldColumnTasks.forEach((t, i) => t.updateOrder(i));
        }

        this.saveData(); // 변경된 데이터를 LocalStorage에 저장
        return true;
    }

    /**
     * @method reorderColumn
     * @description 컬럼의 순서를 변경합니다.
     * @param {string} columnId - 드래그된 컬럼의 ID.
     * @param {number} newIndex - 컬럼의 새 0-기반 인덱스.
     * @returns {boolean} 컬럼 재정렬 성공 여부.
     */
    reorderColumn(columnId, newIndex) {
        const column = this.getColumn(columnId);
        if (!column) {
            console.error(`[Manager] reorderColumn: Column not found with ID ${columnId}`);
            return false;
        }
        
        console.log(`[Manager] 컬럼 재정렬: Column ${columnId} to index ${newIndex}`);

        const otherColumns = this.columns.filter(col => col.id !== columnId); // 드래그된 컬럼 제외
        otherColumns.splice(newIndex, 0, column); // 새 위치에 삽입
        otherColumns.forEach((col, i) => col.updateOrder(i)); // 순서 다시 할당

        this.columns = otherColumns; // 재정렬된 컬럼 목록으로 업데이트
        this.saveData(); // 변경된 데이터를 LocalStorage에 저장
        return true;
    }
}

// js/models/task.js

/**
 * @class Task
 * @description 작업 항목을 나타내는 모델 클래스.
 *              각 작업은 고유 ID, 내용, 소속 컬럼 ID, 순서, 생성 및 업데이트 시간을 가집니다.
 */
class Task {
    /**
     * @constructor
     * @param {string} content - 작업 내용.
     * @param {string} columnId - 작업이 속한 컬럼의 ID.
     * @param {string|null} id - 작업의 고유 ID. 지정되지 않으면 자동으로 생성됩니다.
     * @param {number} order - 컬럼 내 작업 순서.
     * @param {Date} createdAt - 작업 생성 시간.
     * @param {Date} updatedAt - 작업 마지막 업데이트 시간.
     */
    constructor(content, columnId, id = null, order = 0, createdAt = new Date(), updatedAt = new Date()) {
        this.id = id || `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        this.content = content;
        this.columnId = columnId;
        this.order = order;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    /**
     * @method updateContent
     * @description 작업 내용을 업데이트합니다.
     * @param {string} newContent - 새로운 작업 내용.
     */
    updateContent(newContent) {
        this.content = newContent;
        this.updatedAt = new Date();
    }

    /**
     * @method updateOrder
     * @description 컬럼 내 작업 순서를 업데이트합니다.
     * @param {number} newOrder - 새로운 순서.
     */
    updateOrder(newOrder) {
        this.order = newOrder;
        this.updatedAt = new Date();
    }

    /**
     * @method updateColumn
     * @description 작업이 속한 컬럼을 변경합니다.
     * @param {string} newColumnId - 새로운 컬럼의 ID.
     */
    updateColumn(newColumnId) {
        this.columnId = newColumnId;
        this.updatedAt = new Date();
    }

    /**
     * @static
     * @method fromJSON
     * @description JSON 객체로부터 Task 인스턴스를 생성합니다.
     * @param {Object} json - Task 데이터를 포함하는 JSON 객체.
     * @returns {Task} 생성된 Task 인스턴스.
     */
    static fromJSON(json) {
        return new Task(
            json.content,
            json.columnId,
            json.id,
            json.order,
            new Date(json.createdAt),
            new Date(json.updatedAt)
        );
    }
}
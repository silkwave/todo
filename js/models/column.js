// js/models/column.js

/**
 * @class Column
 * @description 컬럼(예: Todo, In Progress, Done)을 나타내는 모델 클래스.
 *              각 컬럼은 고유 ID, 제목, 순서, 생성 및 업데이트 시간을 가집니다.
 */
class Column {
    /**
     * @constructor
     * @param {string} title - 컬럼의 제목.
     * @param {string|null} id - 컬럼의 고유 ID. 지정되지 않으면 자동으로 생성됩니다.
     * @param {number} order - 보드 내 컬럼의 순서.
     * @param {Date} createdAt - 컬럼 생성 시간.
     * @param {Date} updatedAt - 컬럼 마지막 업데이트 시간.
     */
    constructor(title, id = null, order = 0, createdAt = new Date(), updatedAt = new Date()) {
        this.id = id || `column-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        this.title = title;
        this.order = order;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        // Tasks will be managed separately by WaveMemoManager (작업들은 WaveMemoManager에 의해 별도로 관리됩니다)
    }

    /**
     * @method updateTitle
     * @description 컬럼의 제목을 업데이트합니다.
     * @param {string} newTitle - 새로운 컬럼 제목.
     */
    updateTitle(newTitle) {
        this.title = newTitle;
        this.updatedAt = new Date();
    }

    /**
     * @method updateOrder
     * @description 컬럼의 순서를 업데이트합니다.
     * @param {number} newOrder - 새로운 순서.
     */
    updateOrder(newOrder) {
        this.order = newOrder;
        this.updatedAt = new Date();
    }

    /**
     * @static
     * @method fromJSON
     * @description JSON 객체로부터 Column 인스턴스를 생성합니다.
     * @param {Object} json - Column 데이터를 포함하는 JSON 객체.
     * @returns {Column} 생성된 Column 인스턴스.
     */
    static fromJSON(json) {
        return new Column(
            json.title,
            json.id,
            json.order,
            new Date(json.createdAt),
            new Date(json.updatedAt)
        );
    }
}
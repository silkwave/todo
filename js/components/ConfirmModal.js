// js/components/ConfirmModal.js

/**
 * @class ConfirmModal
 * @description 사용자에게 작업을 확인받기 위한 커스텀 모달 대화 상자 컴포넌트.
 */
class ConfirmModal {
    /**
     * @constructor
     * @param {string} message - 모달에 표시될 확인 메시지.
     * @param {function} onConfirm - 사용자가 '확인' 버튼을 눌렀을 때 실행될 콜백 함수.
     */
    constructor(message, onConfirm) {
        this.message = message;
        this.onConfirm = onConfirm;
        this.modalElement = null;
        this._createModal();
    }

    /**
     * @private
     * @method _createModal
     * @description 모달의 DOM 요소를 생성하고 body에 추가합니다.
     */
    _createModal() {
        // 모달 백드롭 생성
        const backdrop = DomHelper.createElement('div', ['modal-backdrop']);
        
        // 모달 컨테이너 생성
        const modal = DomHelper.createElement('div', ['modal']);
        
        // 메시지 요소 생성
        const messageEl = DomHelper.createElement('p', ['modal-message'], {}, this.message);
        
        // 버튼 컨테이너 생성
        const buttonContainer = DomHelper.createElement('div', ['modal-buttons']);
        
        // 확인 버튼 생성
        const confirmButton = DomHelper.createElement('button', ['modal-confirm-btn'], {}, '확인');
        DomHelper.addEventListener(confirmButton, 'click', () => this._handleConfirm());

        // 취소 버튼 생성
        const cancelButton = DomHelper.createElement('button', ['modal-cancel-btn'], {}, '취소');
        DomHelper.addEventListener(cancelButton, 'click', () => this._handleCancel());

        // 요소들을 조립
        DomHelper.appendChild(buttonContainer, confirmButton);
        DomHelper.appendChild(buttonContainer, cancelButton);
        DomHelper.appendChild(modal, messageEl);
        DomHelper.appendChild(modal, buttonContainer);
        DomHelper.appendChild(backdrop, modal);

        this.modalElement = backdrop;
    }

    /**
     * @private
     * @method _handleConfirm
     * @description '확인' 버튼 클릭을 처리합니다. 콜백을 실행하고 모달을 닫습니다.
     */
    _handleConfirm() {
        this.onConfirm();
        this.hide();
    }

    /**
     * @private
     * @method _handleCancel
     * @description '취소' 버튼 클릭을 처리합니다. 모달을 닫습니다.
     */
    _handleCancel() {
        this.hide();
    }

    /**
     * @method show
     * @description 모달을 화면에 표시합니다.
     */
    show() {
        document.body.appendChild(this.modalElement);
        // 애니메이션을 위해 약간의 지연 후 클래스 추가
        setTimeout(() => {
            this.modalElement.classList.add('visible');
        }, 10);
    }

    /**
     * @method hide
     * @description 모달을 화면에서 숨기고 제거합니다.
     */
    hide() {
        this.modalElement.classList.remove('visible');
        // transition이 끝난 후 DOM에서 제거
        DomHelper.addEventListener(this.modalElement, 'transitionend', () => {
            if (this.modalElement.parentNode) {
                this.modalElement.remove();
            }
        }, { once: true });
    }
}

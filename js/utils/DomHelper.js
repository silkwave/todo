// js/utils/DomHelper.js

/**
 * @class DomHelper
 * @description DOM 요소 생성, 조작 및 이벤트 처리를 돕는 유틸리티 클래스.
 *              순수 JavaScript로 DOM 작업을 보다 간결하게 수행할 수 있도록 합니다.
 */
class DomHelper {
    /**
     * @static
     * @method createElement
     * @description 선택적 클래스, 속성 및 텍스트 콘텐츠를 사용하여 새 DOM 요소를 생성합니다.
     * @param {string} tagName - 생성할 요소의 태그 이름 (예: 'div', 'p').
     * @param {string[]} [classes=[]] - 요소에 추가할 클래스 이름 배열.
     * @param {Object} [attributes={}] - 설정할 속성 키-값 쌍의 객체.
     * @param {string} [textContent=''] - 요소의 텍스트 콘텐츠.
     * @returns {HTMLElement} 생성된 DOM 요소.
     */
    static createElement(tagName, classes = [], attributes = {}, textContent = '') {
        const element = document.createElement(tagName);
        if (classes.length > 0) {
            element.classList.add(...classes);
        }
        for (const key in attributes) {
            if (Object.hasOwnProperty.call(attributes, key)) {
                element.setAttribute(key, attributes[key]);
            }
        }
        if (textContent) {
            element.textContent = textContent;
        }
        return element;
    }

    /**
     * @static
     * @method appendChild
     * @description 자식 요소를 부모 요소에 추가합니다.
     * @param {HTMLElement} parent - 부모 DOM 요소.
     * @param {HTMLElement} child - 추가할 자식 DOM 요소.
     */
    static appendChild(parent, child) {
        if (parent && child) {
            parent.appendChild(child);
        }
    }

    /**
     * @static
     * @method removeElement
     * @description DOM에서 요소를 제거합니다.
     * @param {HTMLElement} element - 제거할 DOM 요소.
     */
    static removeElement(element) {
        if (element && element.parentNode) {
            element.parentNode.removeChild(element);
        }
    }

    /**
     * @static
     * @method findElement
     * @description CSS 선택자로 단일 요소를 찾습니다.
     * @param {string} selector - CSS 선택자 문자열.
     * @param {HTMLElement} [parent=document] - 검색할 부모 요소 (기본값은 document).
     * @returns {HTMLElement|null} 찾은 요소 또는 찾지 못한 경우 null.
     */
    static findElement(selector, parent = document) {
        return parent.querySelector(selector);
    }

    /**
     * @static
     * @method findElements
     * @description CSS 선택자로 모든 요소를 찾습니다.
     * @param {string} selector - CSS 선택자 문자열.
     * @param {HTMLElement} [parent=document] - 검색할 부모 요소 (기본값은 document).
     * @returns {NodeListOf<HTMLElement>} 찾은 요소들의 NodeList.
     */
    static findElements(selector, parent = document) {
        return parent.querySelectorAll(selector);
    }

    /**
     * @static
     * @method addEventListener
     * @description 요소에 이벤트 리스너를 추가합니다.
     * @param {HTMLElement} element - 리스너를 추가할 요소.
     * @param {string} eventType - 이벤트 유형 (예: 'click', 'mouseover').
     * @param {Function} handler - 이벤트 핸들러 함수.
     * @param {Object} [options={}] - 이벤트 리스너 옵션 (예: { once: true }).
     */
    static addEventListener(element, eventType, handler, options = {}) {
        if (element) {
            element.addEventListener(eventType, handler, options);
        }
    }

    /**
     * @static
     * @method removeEventListener
     * @description 요소에서 이벤트 리스너를 제거합니다.
     * @param {HTMLElement} element - 리스너를 제거할 요소.
     * @param {string} eventType - 이벤트 유형.
     * @param {Function} handler - 제거할 이벤트 핸들러 함수.
     */
    static removeEventListener(element, eventType, handler) {
        if (element) {
            element.removeEventListener(eventType, handler);
        }
    }
}
// js/app.js

/**
 * @file app.js
 * @description 애플리케이션의 진입점. DOMContentLoaded 이벤트 발생 시 WaveMemoManager와 WaveMemoBoard를 초기화하고
 *              'Clear All Data' 버튼에 대한 이벤트 리스너를 설정합니다.
 */
document.addEventListener('DOMContentLoaded', () => {
    console.log('[App] DOMContentLoaded: 애플리케이션 초기화를 시작합니다.');

    // WaveMemoManager 인스턴스 생성: 데이터 관리 및 LocalStorage 연동
    console.log('[App] WaveMemoManager 인스턴스를 생성합니다.');
    const waveMemoManager = new WaveMemoManager();
    
    // WaveMemoBoard 인스턴스 생성: UI 렌더링 및 사용자 상호작용 처리
    console.log('[App] WaveMemoBoard 인스턴스를 생성합니다.');
    const waveMemoBoard = new WaveMemoBoard(waveMemoManager, 'app');

    // 'Clear All Data' 버튼 찾기
    const clearLocalStorageBtn = DomHelper.findElement('#clear-localstorage-btn');
    if (clearLocalStorageBtn) {
        console.log('[App] \'Clear All Data\' 버튼 이벤트 리스너를 설정합니다.');
        // 버튼 클릭 이벤트 리스너 설정
        DomHelper.addEventListener(clearLocalStorageBtn, 'click', () => {
            const message = '모든 보드 데이터를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.';
            const onConfirm = () => {
                console.log('[App] 사용자가 데이터 삭제를 확인했습니다. LocalStorage를 삭제하고 페이지를 새로고침합니다.');
                localStorage.clear();
                location.reload();
            };

            const confirmModal = new ConfirmModal(message, onConfirm);
            confirmModal.show();
        });
    }
});
# WaveMemo Board

## 소개
WaveMemo Board는 HTML, CSS, Vanilla JavaScript만으로 구현된 간단하고 직관적인 작업 관리 보드입니다.  
작업을 메모(textarea) 형태로 추가하고, 드래그 앤 드롭으로 이동하며, 다크 모드와 로컬 스토리지 기반 데이터 유지를 지원합니다.

## 주요 기능
- 작업 추가, 편집, 삭제
- 드래그 앤 드롭을 통한 정렬 및 컬럼 간 이동
- 다크모드만 
- LocalStorage 기반 데이터 영속성
- Local Storage 데이터 전체 삭제

## 기술 스택
- HTML5  
- CSS3  
- Vanilla JavaScript (ES6+)  
- SVG 아이콘

## 프로젝트 구조

wavememo-board
├── index.html (Clear All Data 버튼 및 메인 컨테이너 포함)
├── css
│ └── styles.css
├── js
│ ├── models
│ │ ├── task.js
│ │ └── column.js
│ ├── components
│ │ ├── TaskCard.js
│ │ ├── Column.js
│ │ └── WaveMemoBoard.js
│ ├── managers
│ │ ├── WaveMemoManager.js
│ ├── utils
│ │ └── DomHelper.js
│ └── app.js
└── README.md


## 설치 및 실행
1. 프로젝트를 클론하거나 다운로드합니다.
2. 브라우저에서 `index.html`을 열면 바로 실행됩니다.
3. 화면의 "+ Add Task" 버튼으로 작업을 추가할 수 있습니다.

## 사용 방법
- 작업 카드를 클릭해 내용을 수정합니다.
- 휴지통 아이콘으로 작업을 삭제합니다.
- 드래그 앤 드롭으로 작업의 순서를 변경하거나 다른 컬럼으로 이동합니다.
- 좌측 상단의 'Clear All Data' 버튼을 클릭하여 모든 데이터를 삭제할 수 있습니다. (확인 팝업 후 실행)

## 주석 
한글

## 답변 
한글 
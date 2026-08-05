let draggedElem = null;

function dragStart(e) {
    console.log('dragStart', this.id);
    draggedElem = this;
    this.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', this.id);
}

function dragEnd() {
    this.classList.remove('dragging');
    draggedElem = null;
}

function dragOver(e) {
    e.preventDefault();
    this.classList.add('drag-over');
}

function dragLeave(e) {
    this.classList.remove('drag-over');
}

function handleDrop(e) {
    e.preventDefault();
    this.classList.remove('drag-over');
    const id = e.dataTransfer.getData('text/plain');
    const ele = document.getElementById(id);
    if (ele) {
        this.appendChild(ele);
        saveBoard();
    }
}

function createCard(title, color, columnIndex, existingId) {
    let div = document.createElement('div');
    div.id = existingId || 'card-' + Date.now();
    div.classList.add('element');
    div.draggable = true;
    
    // Match the original HTML structure with <h5>
    let h5 = document.createElement('h5');
    h5.innerText = title;
    div.appendChild(h5);
    
    div.style.backgroundColor = color || 'rgb(248, 204, 204)';
    div.addEventListener('dragstart', dragStart);
    div.addEventListener('dragend', dragEnd);
    div.addEventListener('click', function() {
        if (confirm('Delete this card?')) {
            this.remove();
            saveBoard();
        }
    });
    
    let columns = document.querySelectorAll('.element-content');
    let targetColumn = columns[columnIndex];
    if (targetColumn) {
        targetColumn.appendChild(div);
        saveBoard();
    }
}

function saveBoard() {
    let data = [];
    let columns = document.querySelectorAll('.element-content');
    
    columns.forEach((column, index) => {
        let cards = column.querySelectorAll('.element');
        cards.forEach((card) => {
            let d = {
                id: card.id,
                title: card.querySelector('h5') ? card.querySelector('h5').innerText : card.innerText,
                color: card.style.backgroundColor,
                columnIndex: index
            };
            data.push(d);
        });
    });
    
    localStorage.setItem('kanbanBoard', JSON.stringify(data));
}

function loadBoard() {
    const saved = localStorage.getItem('kanbanBoard');
    if (!saved) return;
    
    const data = JSON.parse(saved);
    
    // Clear all columns
    let columns = document.querySelectorAll('.element-content');
    columns.forEach((col) => {
        col.innerHTML = '';
    });
    
    // Recreate saved cards
    data.forEach((item) => {
        createCard(item.title, item.color, item.columnIndex, item.id);
    });
}

// --- Setup existing static cards ---
const elements = document.querySelectorAll('.element');
for (let ele of elements) {
    ele.draggable = true;
    ele.addEventListener('dragstart', dragStart);
    ele.addEventListener('dragend', dragEnd);
}

const dropzones = document.querySelectorAll('.element-content');
for (let ele of dropzones) {
    ele.addEventListener('dragover', dragOver);
    ele.addEventListener('dragleave', dragLeave);
    ele.addEventListener('drop', handleDrop);
}

// --- "+" buttons ---
const addBtns = document.querySelectorAll('.add-btn');
for (let btn of addBtns) {
    btn.addEventListener('click', function() {
        let index = parseInt(btn.dataset.column, 10);
        let title = prompt('Enter card title:');
        if (title) {
            createCard(title, prompt('Enter card color:'), index);
        }
    });
}

// --- Load saved board LAST ---
loadBoard();
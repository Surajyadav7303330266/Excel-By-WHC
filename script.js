let activeCell = null;

    function setActiveCell(cell) {
      activeCell = cell;
    }

    function formatCell(style) {
      if (!activeCell) return;
      activeCell.classList.toggle(style);
    }

    function changeFontSize(size) {
      if (!activeCell) return;
      activeCell.style.fontSize = size;
    }

    const fontColorPicker = document.getElementById('FontColorPicker');
    const fontcolorpickerbutton = document.getElementById('fontColorPickerButton');
    fontcolorpickerbutton.addEventListener('click',function(){
        const selectedColor = fontColorPicker.value;
        activeCell.style.color = selectedColor;
    });

    const bgColorPicker = document.getElementById('BGColorPicker');
    const bgcolorpickerbutton = document.getElementById('BGColorPickerButton');
    bgcolorpickerbutton.addEventListener('click',function(){
        const selectedbgColor = bgColorPicker.value;
        activeCell.style.background = selectedbgColor;
    });

    function clearData() {
        const rows = document.querySelectorAll("#spreadsheet tbody tr");
        rows.forEach(function(row){
            const cells = row.querySelectorAll("td");
            for(const i=0; i<cells.length;i++){
                cells.innerHTML = "";
            }
        });
      }

    function saveData() {
      const rows = document.querySelectorAll("#spreadsheet tbody tr");
      const data = [];
      rows.forEach(row => {
        const rowData = [];
        row.querySelectorAll("td").forEach(cell => {
          rowData.push({
            html: cell.innerHTML,
            style: cell.className,
            fontSize: cell.style.fontSize || ""
          });
        });
        data.push(rowData);
      });
      localStorage.setItem("spreadsheetData", JSON.stringify(data));
      alert("Data saved");
    }

    function loadData() {
      const data = JSON.parse(localStorage.getItem("spreadsheetData"));
      if (!data) return;
      const rows = document.querySelectorAll("#spreadsheet tbody tr");
      data.forEach((rowData, rowIndex) => {
        const cells = rows[rowIndex].querySelectorAll("td");
        rowData.forEach((cellData, cellIndex) => {
          const cell = cells[cellIndex];
          cell.innerHTML = cellData.html;
          cell.className = cellData.style;
          cell.style.fontSize = cellData.fontSize;
        });
      });
      alert("Data loaded");
    }

    function exportCSV() {
      let csv = "";
      const rows = document.querySelectorAll("#spreadsheet tbody tr");
      rows.forEach(row => {
        const cells = row.querySelectorAll("td");
        const values = Array.from(cells).map(cell => `"${cell.innerText.replace(/"/g, '""')}"`);
        csv += values.join(",") + "\n";
      });
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "spreadsheet.csv";
      a.click();
      URL.revokeObjectURL(url);
    }

    const noOfRow = 500;
    const noOfCol = 58;

    function handleButtonPressed(event, row, col) {
      if (event.key === "Enter") {
        event.preventDefault();
        const nextRow = row + 1;
        if (nextRow <= noOfRow) {
          const nextCellId = `${String.fromCharCode(65 + col)}${nextRow}`;
          const nextCell = document.getElementById(nextCellId);
          nextCell.innerHTML = nextCellId;
          if (nextCell) nextCell.focus();
        }
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        const nextRow = row - 1;
        if (nextRow <= noOfRow) {
          const nextCellId = `${String.fromCharCode(65 + col)}${nextRow}`;
          const nextCell = document.getElementById(nextCellId);
          nextCell.innerHTML = nextCellId;
          if (nextCell) nextCell.focus();
        }
      }
      if (event.key === "ArrowDown") {
        event.preventDefault();
        const nextRow = row + 1;
        if (nextRow <= noOfRow) {
          const nextCellId = `${String.fromCharCode(65 + col)}${nextRow}`;
          const nextCell = document.getElementById(nextCellId);
          nextCell.innerHTML = nextCellId;
          if (nextCell) nextCell.focus();
        }
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        const nextCol = col - 1;
        if (nextCol <= noOfRow) {
          const nextCellId = `${String.fromCharCode(nextCol)}${row - 1}`;
          const nextCell = document.getElementById(nextCellId);
          nextCell.innerHTML = nextCellId;
          if (nextCell) nextCell.focus();
        }
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        const nextCol = col + 1;
        if (nextCol <= noOfCol) {
          const nextCellId = `${String.fromCharCode(nextCol)}${row + 1}`;
          const nextCell = document.getElementById(nextCellId);
          nextCell.innerHTML = nextCellId;
          if (nextCell) nextCell.focus();
        }
      }
    }
    

    function getCellValue(ref) {
      const cell = document.getElementById(ref);
      return cell ? parseFloat(cell.innerText) || 0 : 0;
    }

    function calculateFormula(cell) {
      const content = cell.innerText.trim();
      if (content.startsWith("=")) {
        try {
          let formula = content.slice(1).toUpperCase();
          // Handle SUM(A1:A3) or A1+A2, etc.
          formula = formula.replace(/SUM([^]+)/gi, (match, range) => {
            const [start, end] = range.split(":");
            const cells = getCellRange(start, end);
            return cells.map(getCellValue).reduce((a, b) => a + b, 0);
          });
          formula = formula.replace(/[A-Z]+[0-9]+/g, ref => getCellValue(ref));
          const result = eval(formula);
          cell.innerText = result;
        } catch (e) {
          cell.innerText = "#ERROR";
          cell.style.color = rgb(255,0,0);
          cell.style.background =  rgb(255,0,0);
        }
      }
    }

    function getCellRange(start, end) {
      const colStart = start.match(/[A-Z]+/)[0];
      const rowStart = parseInt(start.match(/[0-9]+/)[0]);
      const colEnd = end.match(/[A-Z]+/)[0];
      const rowEnd = parseInt(end.match(/[0-9]+/)[0]);

      const startColIndex = colStart.charCodeAt(0);
      const endColIndex = colEnd.charCodeAt(0);

      const cells = [];
      for (let col = startColIndex; col <= endColIndex; col++) {
        for (let row = rowStart; row <= rowEnd; row++) {
          cells.push(String.fromCharCode(col) + row);
        }
      }
      return cells;
    }
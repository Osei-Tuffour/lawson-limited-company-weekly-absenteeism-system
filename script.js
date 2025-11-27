
const weekForm = document.getElementById('weekForm');
const form = document.getElementById('absenteeForm');
const tableBody = document.querySelector('#recordsTable tbody');
const viewWeekForm = document.getElementById('viewWeekForm');
const weekSelector = document.getElementById('weekSelector');
const absenceDateInput = document.getElementById('absenceDate');
const daysAbsentInput = document.getElementById('daysAbsent');

let allWeeks = JSON.parse(localStorage.getItem('allWeeks')) || [];
let currentWeekIndex = allWeeks.length - 1;
let records = [];
let weekDetails = {
  supervisor: '',
  department: '',
  groupNumber: '',
  weekStart: '',
  weekEnd: ''
};

function calculateAbsentDays(numDays, currentDate) {
  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']; // Exclude Sunday as off day
  const absentDays = [];
  const today = new Date(currentDate);
  const todayIndex = today.getDay(); // 0=Sunday, 1=Monday, ..., 6=Saturday
  // If today is Sunday, treat as Saturday (last working day)
  const adjustedIndex = todayIndex === 0 ? 5 : (todayIndex === 1 ? 0 : todayIndex - 1);
  for (let i = 0; i < numDays; i++) {
    const dayIndex = (adjustedIndex + i) % 6;
    absentDays.push(daysOfWeek[dayIndex]);
  }
  return absentDays;
}

function loadCurrentWeek() {
  if (currentWeekIndex >= 0 && allWeeks[currentWeekIndex]) {
    weekDetails = allWeeks[currentWeekIndex].weekDetails;
    records = allWeeks[currentWeekIndex].records;
    document.getElementById('supervisor').value = weekDetails.supervisor;
    document.getElementById('department').value = weekDetails.department || '';
    document.getElementById('groupNumber').value = weekDetails.groupNumber || '';
    document.getElementById('weekStart').value = weekDetails.weekStart;
    document.getElementById('weekEnd').value = weekDetails.weekEnd;
  } else {
    records = [];
    weekDetails = { supervisor: '', department: '', groupNumber: '', weekStart: '', weekEnd: '' };
  }
  displayRecords();
  populateWeekSelector();
}

window.onload = () => {
  loadCurrentWeek();
  updateRequiredFields();
};

absenceDateInput.addEventListener('input', updateRequiredFields);
daysAbsentInput.addEventListener('input', updateRequiredFields);

function updateRequiredFields() {
  const dateProvided = absenceDateInput.value.trim() !== '';
  const daysProvided = daysAbsentInput.value.trim() !== '';
  if (dateProvided) {
    daysAbsentInput.required = false;
  } else {
    daysAbsentInput.required = true;
  }
  if (daysProvided) {
    absenceDateInput.required = false;
  } else {
    absenceDateInput.required = true;
  }
}

function populateWeekSelector() {
  weekSelector.innerHTML = '';
  allWeeks.forEach((week, idx) => {
    const label = `${week.weekDetails.weekStart} to ${week.weekDetails.weekEnd} (${week.weekDetails.supervisor})`;
    const option = document.createElement('option');
    option.value = idx;
    option.textContent = label;
    weekSelector.appendChild(option);
  });
  if (currentWeekIndex >= 0) weekSelector.value = currentWeekIndex;
}

weekForm.addEventListener('submit', e => {
  e.preventDefault();
  weekDetails = {
    supervisor: document.getElementById('supervisor').value.trim(),
    department: document.getElementById('department').value.trim(),
    groupNumber: document.getElementById('groupNumber').value.trim(),
    weekStart: document.getElementById('weekStart').value,
    weekEnd: document.getElementById('weekEnd').value
  };
  // Start a new week
  records = [];
  allWeeks.push({ weekDetails, records });
  currentWeekIndex = allWeeks.length - 1;
  localStorage.setItem('allWeeks', JSON.stringify(allWeeks));
  loadCurrentWeek();
  alert('Week details saved!');
});

form.addEventListener('submit', e => {
  e.preventDefault();
  let numDaysAbsent = parseInt(document.getElementById('daysAbsent').value);
  let absenceDate = document.getElementById('absenceDate').value;
  if (absenceDate) {
    // If date is provided, treat as 1 day absence on that date
    numDaysAbsent = 1;
  } else {
    absenceDate = new Date().toISOString().split('T')[0]; // Use current date if not provided
  }
  const absentDays = calculateAbsentDays(numDaysAbsent, absenceDate);
  const remarksInput = document.getElementById('remarks').value.trim();
  const remarksArray = remarksInput ? remarksInput.split(',').map(r => r.trim()) : [];
  // Pad remarks array to match daysAbsent length
  while (remarksArray.length < absentDays.length) {
    remarksArray.push('');
  }
  remarksArray.splice(absentDays.length); // Trim if more remarks than days
  const record = {
    employee: document.getElementById('employee').value.trim(),
    daysAbsent: absentDays,
    remarks: remarksArray
  };
  records.push(record);
  allWeeks[currentWeekIndex].records = records;
  localStorage.setItem('allWeeks', JSON.stringify(allWeeks));
  displayRecords();
  form.reset();
});

viewWeekForm.addEventListener('submit', e => {
  e.preventDefault();
  currentWeekIndex = parseInt(weekSelector.value);
  loadCurrentWeek();
});

function displayRecords() {
  tableBody.innerHTML = '';
  records.forEach((rec, index) => {
    const daysString = Array.isArray(rec.daysAbsent) ? rec.daysAbsent.join(', ') : rec.daysAbsent;
    const remarksString = Array.isArray(rec.remarks) ? rec.remarks.join(', ') : rec.remarks;
    const row = `<tr>
      <td>${rec.employee}</td>
      <td>${daysString}</td>
      <td>${remarksString}</td>
      <td><button onclick="updateRecord(${index})" style="background:#28a745">Update</button></td>
      <td><button onclick="removeRecord(${index})" style="background:#dc3545">X</button></td>
    </tr>`;
    tableBody.innerHTML += row;
  });
}

// Update record logic
function updateRecord(index) {
  const rec = records[index];
  const newEmployee = prompt('Update Employee Name:', rec.employee);
  const newNumDaysAbsent = parseInt(prompt('Update Number of Days Absent:', rec.daysAbsent.length));
  const newRemarksInput = prompt('Update Remarks (comma-separated for each day):', Array.isArray(rec.remarks) ? rec.remarks.join(', ') : rec.remarks);
  if (newEmployee && !isNaN(newNumDaysAbsent)) {
    const absenceDate = prompt('Update Absence Date (YYYY-MM-DD):', new Date().toISOString().split('T')[0]);
    const newDaysAbsent = calculateAbsentDays(newNumDaysAbsent, absenceDate);
    const newRemarksArray = newRemarksInput ? newRemarksInput.split(',').map(r => r.trim()) : [];
    while (newRemarksArray.length < newDaysAbsent.length) {
      newRemarksArray.push('');
    }
    newRemarksArray.splice(newDaysAbsent.length);
    records[index] = {
      employee: newEmployee,
      daysAbsent: newDaysAbsent,
      remarks: newRemarksArray
    };
    allWeeks[currentWeekIndex].records = records;
    localStorage.setItem('allWeeks', JSON.stringify(allWeeks));
    displayRecords();
  }
}

function removeRecord(index) {
  records.splice(index, 1);
  allWeeks[currentWeekIndex].records = records;
  localStorage.setItem('allWeeks', JSON.stringify(allWeeks));
  displayRecords();
}

async function generatePDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text('Weekly Absenteeism Report', 20, 20);
  doc.setFontSize(12);
  doc.text(`Supervisor: ${weekDetails.supervisor}`, 20, 30);
  doc.text(`Department: ${weekDetails.department || ''}`, 20, 40);
  doc.text(`Group Number: ${weekDetails.groupNumber || ''}`, 20, 50);
  doc.text(`Week Start: ${weekDetails.weekStart} | Week End: ${weekDetails.weekEnd}`, 20, 60);
  doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 70);

  // Table header
  let y = 85;
  doc.setFontSize(10);
  doc.text('Employee', 20, y);
  const startDate = new Date(weekDetails.weekStart);
  const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']; // Exclude Sunday as off day
  dayLabels.forEach((label, idx) => {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + idx);
    const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    doc.text(`${label}\n${dateStr}`, 60 + idx * 15, y);
  });
  doc.text('Total', 150, y);
  y += 12;
  doc.setLineWidth(0.5);
  doc.line(20, y, 165, y); // Adjust line width
  y += 6;
  // Table rows
  records.forEach((rec) => {
    doc.text(rec.employee, 20, y);
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']; // Exclude Sunday
    days.forEach((day, idx) => {
      const dayIndex = Array.isArray(rec.daysAbsent) ? rec.daysAbsent.indexOf(day) : -1;
      const remark = dayIndex >= 0 && Array.isArray(rec.remarks) && rec.remarks[dayIndex] ? rec.remarks[dayIndex] : '';
      doc.text(remark, 60 + idx * 15, y);
    });
    const totalDays = Array.isArray(rec.daysAbsent) ? rec.daysAbsent.length : 0;
    doc.text(totalDays.toString(), 150, y);
    y += 8;
    if (y > 270) {
      doc.addPage();
      y = 20;
    }
  });

  doc.save(`weekly_absenteeism_${Date.now()}.pdf`);
}

function clearData() {
  if (confirm('Are you sure you want to clear all records for the current week?')) {
    records = [];
    allWeeks[currentWeekIndex].records = records;
    localStorage.setItem('allWeeks', JSON.stringify(allWeeks));
    displayRecords();
  }
}

function deleteSelectedWeek() {
  const selectedIndex = parseInt(weekSelector.value);
  if (selectedIndex >= 0 && allWeeks[selectedIndex]) {
    if (confirm(`Are you sure you want to delete the week: ${allWeeks[selectedIndex].weekDetails.weekStart} to ${allWeeks[selectedIndex].weekDetails.weekEnd}?`)) {
      allWeeks.splice(selectedIndex, 1);
      if (currentWeekIndex >= selectedIndex) {
        currentWeekIndex = Math.max(0, currentWeekIndex - 1);
      }
      localStorage.setItem('allWeeks', JSON.stringify(allWeeks));
      loadCurrentWeek();
    }
  }
}

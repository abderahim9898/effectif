import './style.css'

let activeForm = 1;
let categories = [];
let tasks = [];
let selectedTasks = [];

const API_URLS = {
  1: {
    categories: 'https://script.google.com/macros/s/AKfycbxLSEPXBHctMIigbNugYuXB2DvUeHRUp0dxug3-bhoPP0_HduBj1LbSCdpl_UA25p1zdw/exec',
    tasks: 'https://script.google.com/macros/s/AKfycbzXLs8hnSLVmny0fm2of-JCM0rboTyNvFA8Vsvi_trtAEIUkIdmu5EZWFmKXXXPtUE-oA/exec',
    submit: 'https://script.google.com/macros/s/AKfycbxDUEwNj-Ex8PE08Fcl0Hr62NUQBo2ZQowsy5steHKsuCaOgEjQ-TnjeDAuNrJ86rZd/exec'
  },
  2: {
    categories: 'https://script.google.com/macros/s/AKfycbxoy923OwLPZA7S2wq5qOjcp8xA1IVc-28vxSMXDCqobxt9keI_NRfQLwe9E1Y1w12OoQ/exec',
    tasks: 'https://script.google.com/macros/s/AKfycbxpr6RkAEwDWM-rJ6bL-KUl33oNECqJeGamHvfMvCCWv6MgF9318VDQ4qBQZPCPYoPDsA/exec',
    submit: 'https://script.google.com/macros/s/AKfycbzKpIzXMQF46Pxy6wsKrdvz8HJ_Aufb1IZbNFj6m9FZZ6j1ueYADrXCNFnYvvd2JJYL/exec'
  }
};

function initApp() {
  const dateInput = document.getElementById('date');
  dateInput.value = new Date().toISOString().split('T')[0];

  setupEventListeners();
  fetchCategories();
  initializeSelect2();
}

function initializeSelect2() {
  if (window.jQuery && jQuery().select2) {
    $('#category').select2({
      placeholder: 'Sélectionnez une catégorie',
      allowClear: true
    });
  }
}

function setupEventListeners() {
  document.querySelectorAll('.toggle-btn').forEach(btn => {
    btn.addEventListener('click', handleFormToggle);
  });

  document.getElementById('select-tasks').addEventListener('click', handleSelectTasksClick);
  document.getElementById('submit').addEventListener('click', handleSubmitClick);

  document.querySelector('.modal-close').addEventListener('click', closeTaskModal);
  document.getElementById('cancel-selection').addEventListener('click', closeTaskModal);
  document.getElementById('confirm-selection').addEventListener('click', handleConfirmSelection);

  document.getElementById('cancel-submit').addEventListener('click', closeConfirmationModal);
  document.getElementById('confirm-submit').addEventListener('click', handleConfirmSubmit);

  document.getElementById('search').addEventListener('input', handleSearch);

  document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('show');
      }
    });
  });
}

function handleFormToggle(e) {
  document.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('active'));
  e.currentTarget.classList.add('active');
  activeForm = parseInt(e.currentTarget.dataset.form);
  resetForm();
  fetchCategories();
}

async function fetchCategories() {
  try {
    showLoading(document.getElementById('category'));
    const response = await fetch(API_URLS[activeForm].categories);
    categories = await response.json();

    const select = document.getElementById('category');
    select.innerHTML = '<option value="">Sélectionnez une catégorie</option>';
    categories.forEach(category => {
      const option = document.createElement('option');
      option.value = category;
      option.textContent = category;
      select.appendChild(option);
    });

    $('#category').val(null).trigger('change');
    hideLoading(select);
  } catch (error) {
    console.error('Erreur lors de la récupération des catégories:', error);
    showToast('Échec du chargement des catégories', 'error');
    hideLoading(document.getElementById('category'));
  }
}

async function fetchTasks() {
  try {
    const response = await fetch(API_URLS[activeForm].tasks);
    tasks = await response.json();
    applyAutoSelection();
    renderTaskList();
  } catch (error) {
    console.error('Erreur lors de la récupération des tâches:', error);
    showToast('Échec du chargement des tâches', 'error');
  }
}

function handleSelectTasksClick() {
  const category = document.getElementById('category').value;
  if (!category) {
    showToast("Veuillez sélectionner une catégorie d'abord", 'warning');
    return;
  }
  openTaskModal();
  fetchTasks();
}

function openTaskModal() {
  document.getElementById('task-modal').classList.add('show');
  document.getElementById('search').value = '';
}

function closeTaskModal() {
  document.getElementById('task-modal').classList.remove('show');
}

function closeConfirmationModal() {
  document.getElementById('confirmation-modal').classList.remove('show');
}

function applyAutoSelection() {
  const category = document.getElementById('category').value;

  console.log('Apply auto-selection - Active Form:', activeForm);
  console.log('Apply auto-selection - Category:', category);
  console.log('Available tasks:', tasks.map(t => t.task));

  if (activeForm === 2 && category === 'S G F-20 (FIXE)') {
    const autoSelectTasks = ['responsable', 'chef caporal', 'pointeur', 'Stationnaire', 'Irrigation', 'Technicien', 'Control qualité', 'Menage', 'Gardien'];

    autoSelectTasks.forEach(taskName => {
      console.log('Looking for task:', taskName);
      const task = tasks.find(t => {
        const match = t.task.toLowerCase().trim() === taskName.toLowerCase().trim();
        console.log(`  Comparing "${t.task}" with "${taskName}": ${match}`);
        return match;
      });

      if (task) {
        console.log('  Found task:', task.task);
        if (!selectedTasks.some(st => st.task === task.task)) {
          selectedTasks.push({ task: task.task, count: 0 });
          console.log('  Added to selectedTasks');
        } else {
          console.log('  Already in selectedTasks');
        }
      } else {
        console.log('  Task not found in tasks array');
      }
    });

    console.log('Final auto-selected tasks:', selectedTasks.map(t => t.task));
  }

    if (activeForm === 2 && category === 'S G F-20 (VARIABLE)') {
    const autoSelectTasks = ['Irrigation', 'Traitement', 'Magasinier', 'Desherbage', 'Entretien Serre', 'BANDS', 'Recolte'];

    autoSelectTasks.forEach(taskName => {
      console.log('Looking for task:', taskName);
      const task = tasks.find(t => {
        const match = t.task.toLowerCase().trim() === taskName.toLowerCase().trim();
        console.log(`  Comparing "${t.task}" with "${taskName}": ${match}`);
        return match;
      });

      if (task) {
        console.log('  Found task:', task.task);
        if (!selectedTasks.some(st => st.task === task.task)) {
          selectedTasks.push({ task: task.task, count: 0 });
          console.log('  Added to selectedTasks');
        } else {
          console.log('  Already in selectedTasks');
        }
      } else {
        console.log('  Task not found in tasks array');
      }
    });

    console.log('Final auto-selected tasks:', selectedTasks.map(t => t.task));
  }
}

function handleSearch(e) {
  const searchTerm = e.target.value.toLowerCase();
  const filteredTasks = tasks.filter(task =>
    task.task.toLowerCase().includes(searchTerm)
  );
  renderTaskList(filteredTasks);
}

function renderTaskList(filteredTasks = tasks) {
  const taskList = document.getElementById('task-list');

  if (filteredTasks.length === 0) {
    taskList.innerHTML = '<p style="text-align: center; color: var(--color-gray-500); padding: 2rem;">Aucune tâche trouvée</p>';
    return;
  }

  taskList.innerHTML = filteredTasks.map(task => `
    <label class="task-checkbox-item">
      <input type="checkbox"
             value="${escapeHtml(task.task)}"
             ${selectedTasks.some(t => t.task === task.task) ? 'checked' : ''}>
      <span>${escapeHtml(task.task)}</span>
    </label>
  `).join('');

  taskList.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
    checkbox.addEventListener('change', handleTaskCheckboxChange);
  });
}

function handleTaskCheckboxChange(e) {
  const taskName = e.target.value;
  if (e.target.checked) {
    if (!selectedTasks.some(t => t.task === taskName)) {
      selectedTasks.push({ task: taskName, count: 0 });
    }
  } else {
    selectedTasks = selectedTasks.filter(t => t.task !== taskName);
  }
}

function handleConfirmSelection() {
  closeTaskModal();
  renderSelectedTasks();
  updateTotal();
}

function renderSelectedTasks() {
  const container = document.getElementById('selected-tasks');

  if (selectedTasks.length === 0) {
    container.innerHTML = '';
    document.getElementById('submit').style.display = 'none';
    return;
  }

  container.innerHTML = selectedTasks.map(task => `
    <div class="task-item">
      <span class="task-item-name">${escapeHtml(task.task)}</span>
      <input type="number"
             min="0"
             value="${task.count || ''}"
             placeholder="0"
             data-task="${escapeHtml(task.task)}">
    </div>
  `).join('');

  container.querySelectorAll('input[type="number"]').forEach(input => {
    input.addEventListener('input', handleTaskCountChange);
  });

  document.getElementById('submit').style.display = 'block';
}

function handleTaskCountChange(e) {
  const taskName = e.target.dataset.task;
  const count = parseInt(e.target.value) || 0;
  const task = selectedTasks.find(t => t.task === taskName);
  if (task) {
    task.count = count;
    updateTotal();
  }
}

function updateTotal() {
  const total = selectedTasks.reduce((sum, task) => sum + (task.count || 0), 0);
  document.getElementById('total-counter').textContent = total;
}

function handleSubmitClick() {
  const date = document.getElementById('date').value;
  const category = document.getElementById('category').value;

  if (!date || !category) {
    showToast('Veuillez remplir tous les champs obligatoires', 'warning');
    return;
  }

  const tasksWithCount = selectedTasks.filter(task => task.count > 0);
  if (tasksWithCount.length === 0) {
    showToast('Veuillez saisir au moins une quantité', 'warning');
    return;
  }

  document.getElementById('confirmation-modal').classList.add('show');
}

async function handleConfirmSubmit() {
  const date = document.getElementById('date').value;
  const category = document.getElementById('category').value;
  const tasksWithCount = selectedTasks.filter(task => task.count > 0);

  const payload = {
    date,
    category,
    FINCA: 'FINCA 20',
    tasks: tasksWithCount
  };

  const submitBtn = document.getElementById('confirm-submit');
  const originalContent = submitBtn.innerHTML;

  try {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="loading-spinner"></span> Envoi...';

    await fetch(API_URLS[activeForm].submit, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    closeConfirmationModal();
    showToast('Données soumises avec succès!', 'success');
    resetForm();
  } catch (error) {
    console.error('Erreur lors de la soumission:', error);
    showToast('Échec de la soumission des données', 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalContent;
  }
}

function resetForm() {
  selectedTasks = [];
  $('#category').val(null).trigger('change');
  document.getElementById('selected-tasks').innerHTML = '';
  document.getElementById('submit').style.display = 'none';
  document.getElementById('total-counter').textContent = '0';
  document.getElementById('date').value = new Date().toISOString().split('T')[0];
}

function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = `toast show ${type}`;

  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

function showLoading(element) {
  element.disabled = true;
  element.classList.add('loading');
}

function hideLoading(element) {
  element.disabled = false;
  element.classList.remove('loading');
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}

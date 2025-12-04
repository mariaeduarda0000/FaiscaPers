import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

type LogType = 'recurso' | 'local' | 'perigo';

interface LogEntry {
  id: string;
  type: LogType;
  title: string;
  description: string;
  meta: string;
  timestamp: number;
}

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage implements OnInit {
  entries: LogEntry[] = [];
  filteredEntries: LogEntry[] = [];
  currentFilter: LogType | 'all' = 'all';
  
  isModalOpen = false;
  modalMode: LogType = 'recurso'; // Controla qual formulário exibir
  
  logForm: FormGroup;
  currentSessionId = '';
  stats = { recurso: 0, local: 0, perigo: 0 };

  constructor(private fb: FormBuilder) {
    this.currentSessionId = Math.random().toString(36).substr(2, 9).toUpperCase();

    this.logForm = this.fb.group({
      type: ['recurso', Validators.required],
      title: ['', Validators.required],
      description: ['', Validators.required],
      meta: ['', Validators.required]
    });
  }

  ngOnInit() {
    this.loadFromStorage();
  }

  loadFromStorage() {
    const data = localStorage.getItem('faisca_diary_v1');
    if (data) {
      try {
        this.entries = JSON.parse(data);
      } catch (e) {
        console.error('Dados corrompidos', e);
        this.entries = [];
      }
    } else {
      this.entries = [
        { id: '1', type: 'recurso', title: 'Cabo de Cobre', description: 'Recuperado de droide avariado.', meta: '3m', timestamp: Date.now() },
        { id: '2', type: 'perigo', title: 'Sombra', description: 'Movimento detectado no setor 4.', meta: 'Letal', timestamp: Date.now() }
      ];
      this.saveToStorage();
    }
    this.applyFilter();
  }

  saveToStorage() {
    localStorage.setItem('faisca_diary_v1', JSON.stringify(this.entries));
    this.updateStats();
  }

  saveEntry() {
    if (this.logForm.valid) {
      const newEntry: LogEntry = {
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        ...this.logForm.value
      };

      this.entries.unshift(newEntry);
      this.saveToStorage();
      this.applyFilter();
      this.closeModal();
    }
  }

  deleteEntry(id: string) {
    this.entries = this.entries.filter(e => e.id !== id);
    this.saveToStorage();
    this.applyFilter();
  }

  segmentChanged(ev: any) {
    this.currentFilter = ev.detail.value;
    this.applyFilter();
  }

  applyFilter() {
    if (this.currentFilter === 'all') {
      this.filteredEntries = this.entries;
    } else {
      this.filteredEntries = this.entries.filter(e => e.type === this.currentFilter);
    }
    this.updateStats();
  }

  updateStats() {
    this.stats.recurso = this.entries.filter(e => e.type === 'recurso').length;
    this.stats.local = this.entries.filter(e => e.type === 'local').length;
    this.stats.perigo = this.entries.filter(e => e.type === 'perigo').length;
  }

  // --- Nova Lógica do Modal ---
  
  openModal(type: LogType) {
    this.modalMode = type;
    // Reseta o form já com o tipo correto fixado
    this.logForm.reset({ 
      type: type,
      title: '', 
      description: '', 
      meta: '' 
    });
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
  }
}
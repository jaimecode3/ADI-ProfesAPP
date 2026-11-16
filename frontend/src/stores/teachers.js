import { defineStore } from 'pinia';

export const useTeachersStore = defineStore('teachers', {
  state: () => ({
    items: [],
    total: 0,
    page: 1,
    loading: false,
    error: null
  })
});

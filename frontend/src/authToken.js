import {ref} from 'vue';

//zmienna przechowujaca token z bazy i jest wspoldzeilona miedzy komponentami i widokami
export const token = ref(null);
//wspoldzielona zmienna przechwujaca dane zalogowanego usera wykorzystywana w wiokach i kopmonentach
export const user = ref(null);
import {ref} from 'vue';
import { useStorage } from '@vueuse/core'


//zmienna przechowujaca token z bazy i jest wspoldzeilona miedzy komponentami i widokami
// export const token = ref(null);
export const token = useStorage("Token", null, sessionStorage);
//wspoldzielona zmienna przechwujaca dane zalogowanego usera wykorzystywana w wiokach i kopmonentach
// export const user = ref(null);
//undefined to domyslne miejsce przechowywania danych (jak undefined to localStorage)
//serializer to wlasne okreslenie przeksztalcania danych
export const user = useStorage("User", null, sessionStorage, {
    serializer: { 
    //zamiana na obiekt JSON na obiekt JS przy odczycie wartosci
    read: (value) => JSON.parse(value),
    //zamiana obiekt JS na JSON
    write: (value) => JSON.stringify(value)
}});
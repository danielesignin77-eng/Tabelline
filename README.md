# MatheMagia - Guida alla Pubblicazione

Ecco i passaggi per pubblicare questa applicazione web (che funziona come un'app su Android) usando GitHub e Vercel.

## 1. Preparazione su GitHub
1.  Vai su [GitHub.com](https://github.com) e crea un account se non ne hai uno.
2.  Crea un **Nuovo Repository** (chiama es. `mathemagia`).
3.  Carica tutti i file generati in questo repository.
    *   Assicurati di avere un file `package.json` (Vercel lo rileva automaticamente per installare React/Vite/Next). *Nota: In questo ambiente generato, assumiamo una struttura standard React Vite.*

## 2. Ottenere la Chiave API di Gemini
1.  Vai su [Google AI Studio](https://aistudio.google.com/).
2.  Clicca su **Get API key**.
3.  Crea una chiave in un nuovo progetto. Copia questa stringa (inizia con `AIza...`).

## 3. Pubblicazione su Vercel
1.  Vai su [Vercel.com](https://vercel.com) e registrati con il tuo account GitHub.
2.  Clicca su **"Add New..."** -> **"Project"**.
3.  Seleziona il repository `mathemagia` che hai appena creato.
4.  Nella schermata di configurazione:
    *   **Environment Variables**: Espandi questa sezione.
    *   Nome: `API_KEY`
    *   Valore: Incolla la tua chiave API di Google Gemini.
    *   Clicca "Add".
5.  Clicca su **Deploy**.
6.  Attendi circa 1 minuto. Vercel ti fornirà un link (es. `mathemagia.vercel.app`).

## 4. Installazione su Android
1.  Invia il link al tuo smartphone Android.
2.  Apri il link con Chrome.
3.  Tocca i tre puntini in alto a destra -> **"Aggiungi a schermata Home"**.
4.  L'app apparirà come un'applicazione nativa sul telefono del bambino/a.

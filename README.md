# 🎌 Minimalist Nihongo Flashcards

### **About the App**

This is a **Minimalist Nihongo Flashcard** application designed for focused, distraction-free Japanese language study. It is a "Bring Your Own Data" tool, meaning it processes your vocabulary lists entirely within your browser for maximum privacy. The app features a smart review loop that shuffles incorrect cards back into a "review pile" until you have mastered every item in your session. It also integrates high-quality Japanese audio to help with pronunciation and listening skills.

---

### **How to Use It**

1.  **Prepare Your Data**: Organize your vocabulary in a spreadsheet using the specific 5-column format required by the app.
2.  **Export to CSV**: Save your spreadsheet as a **.csv** (Comma Separated Values) file.
3.  **Upload**: Open the web app and click the **"Upload CSV"** button to load your file.
4.  **Select Mode**: Choose between **"Kanji"** or **"Vocab"** practice rounds.
5.  **Study & Review**:
    - Click **"Show Answer"** to reveal the meaning and example sentences.
    - Mark yourself as **"Correct"** or **"Incorrect"**.
    - **Review Round**: If you get a card wrong, the app automatically shuffles it back for you to try again at the end of the round.
6.  **Audio**: Use the 🔊 button to hear the pronunciation of the main word or individual example sentences.

---

### **Google Sheets Data Format**

To ensure your data imports correctly, copy the table below and paste it into cell **A1** of your Google Sheet.(Download CSV file provided in the folder)

| Type  | Front              | Meaning                | Sound           | Examples                                                                     |
| :---- | :----------------- | :--------------------- | :-------------- | :--------------------------------------------------------------------------- |
| kanji | 証                 | evidence; proof        | ショウ / あかし | 証[しょう]明[めい] - proof \| 証[しょう]拠[こ] - evidence                    |
| kanji | 型                 | model; type            | ケイ / かた     | 大[おお]型[がた] - large scale \| 型[かた]番[ばん] - model number            |
| vocab | 構[こう]築[ちく]   | construction; building |                 | システムを構[こう]築[ちく]する。 - To build a system.                        |
| vocab | 食[た]べる         | to eat                 |                 | 朝[あさ]ご飯[はん]を食[た]べる。 - To eat breakfast. \| リンゴを食[た]べる。 |
| vocab | 言[い]い換[か]える | to paraphrase          |                 | 簡[かん]単[たん]な言[こと]葉[ば]に言[い]い換[か]える。                       |

**Technical Specifications:**

- **Front**: Use brackets `[ ]` to mark Furigana for proper vertical rendering.
- **Examples**: Use the pipe `|` symbol to separate multiple sentences within one cell.
- **Audio Logic**: The audio engine will only read the Japanese text and will ignore everything after a dash `-` (the English translation).

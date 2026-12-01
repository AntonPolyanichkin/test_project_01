const questionList = document.querySelector("#question-list");
const searchInput = document.querySelector("#search");
const answerFilter = document.querySelector("#answer-filter");
const resultCount = document.querySelector("#result-count");
const emptyState = document.querySelector("#empty-state");
const toggleAllButton = document.querySelector("#toggle-all");

let questions = [];

function renderQuestions() {
  const searchTerm = searchInput.value.trim().toLocaleLowerCase("uk");
  const answerMode = answerFilter.value;

  const visibleQuestions = questions.filter((question) => {
    const hasAnswer = question.answer.trim().length > 0;
    const matchesSearch = `${question.title} ${question.answer}`
      .toLocaleLowerCase("uk")
      .includes(searchTerm);
    const matchesAnswerMode =
      answerMode === "all" ||
      (answerMode === "answered" && hasAnswer) ||
      (answerMode === "unanswered" && !hasAnswer);

    return matchesSearch && matchesAnswerMode;
  });

  questionList.replaceChildren(
    ...visibleQuestions.map((question) => {
      const item = document.createElement("details");
      item.className = "question-item";

      const summary = document.createElement("summary");
      const number = document.createElement("span");
      number.className = "question-number";
      number.textContent = String(question.number).padStart(2, "0");

      const title = document.createElement("span");
      title.className = "question-title";
      title.textContent = question.title;
      summary.append(number, title);

      const answer = document.createElement("p");
      answer.className = "answer";
      if (question.answer.trim()) {
        answer.textContent = question.answer;
      } else {
        answer.classList.add("answer-missing");
        answer.textContent = "Відповідь поки не додано.";
      }

      item.append(summary, answer);
      return item;
    }),
  );

  resultCount.textContent = `Показано ${visibleQuestions.length} з ${questions.length} запитань`;
  emptyState.hidden = visibleQuestions.length > 0;
  toggleAllButton.hidden = visibleQuestions.length === 0;
  toggleAllButton.textContent = "Розгорнути всі";
}

searchInput.addEventListener("input", renderQuestions);
answerFilter.addEventListener("change", renderQuestions);

toggleAllButton.addEventListener("click", () => {
  const items = [...questionList.querySelectorAll("details")];
  const shouldExpand = items.some((item) => !item.open);

  items.forEach((item) => {
    item.open = shouldExpand;
  });
  toggleAllButton.textContent = shouldExpand ? "Згорнути всі" : "Розгорнути всі";
});

fetch("data/questions.json")
  .then((response) => {
    if (!response.ok) {
      throw new Error(`Не вдалося завантажити запитання (${response.status}).`);
    }
    return response.json();
  })
  .then((data) => {
    if (!Array.isArray(data)) {
      throw new Error("Файл із запитаннями має неправильний формат.");
    }
    questions = data;
    renderQuestions();
  })
  .catch((error) => {
    console.error(error);
    resultCount.textContent = "Не вдалося завантажити запитання.";
    emptyState.textContent = "Перевірте, що сайт запущено через локальний вебсервер.";
    emptyState.hidden = false;
    toggleAllButton.hidden = true;
  });

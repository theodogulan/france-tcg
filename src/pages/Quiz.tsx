import { AVenir } from "../components/AVenir";

export function Quiz() {
  return (
    <>
      <h1>Quiz</h1>
      <AVenir etape={7} contenu="4 questions à choix multiple. 3 bonnes réponses donnent un pli et 20 tampons, 4 bonnes réponses un pli et 40 tampons. 3 quiz par jour au plus." />
    </>
  );
}

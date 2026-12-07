# Plain English

Read this file before you write or rewrite text in a skill.

These rules come from ASD-STE100, Simplified Technical English (https://www.asd-ste100.org/). The aerospace industry made STE for readers who cannot ask the writer a question. An agent that reads a skill is the same kind of reader. This file gives the sentence rules in short form. It does not include the STE word list.

## Two modes

- **Strict**: text that an agent reads and obeys. This includes skills, reference files, agent instructions, tool descriptions, and error messages. Obey all the rules.
- **Light**: text for people, such as a README, a decision record, or a pull request. Obey the sentence rules. Treat the word rules as advice.

The rules do not apply to code, command names, license texts, or generated text.

## Sentence rules

| Rule | Write | Do not write |
| --- | --- | --- |
| Use the active voice. | "The checker reads each file." | "Each file is read." |
| Give one instruction in each sentence. | "Run the tests. Save the log." | "Run the tests and save the log, then send it." |
| Keep sentences short. | 20 words maximum for an instruction. 25 words maximum for all other sentences. | A sentence with many clauses. |
| Use one-word verbs. | "Start the job." "Remove the panel." | "Kick off the job." "Take off the panel." |
| Use a full stop, not a semicolon. | Two sentences. | Two clauses with a semicolon between them. |
| Keep noun groups short. | Three nouns maximum: "skill name rule". | "skill frontmatter name length rule". |
| Keep all the words. | "Files that are not saved are lost." | "Files not saved lost." |
| Use simple tenses. | "The check failed." | "The check has failed." |
| Keep paragraphs short. | One topic and six sentences maximum. | A paragraph with two topics. |
| Use lists for sequences. | A list for three or more steps or conditions. | Three steps in one sentence. |

Use a compound tense only when the simple tense loses a fact. Example: "the job has finished" tells that the output is ready now.

## Word rules

- Use one word for one meaning. Use it each time. Do not change between "check", "verify", and "confirm" for one action.
- Use the verb, not a noun made from the verb: "analyze the log", not "perform an analysis of the log".
- Use the most common word: "use", not "utilize".
- Define each necessary technical term one time. A repo can keep these terms in a glossary.

## Keep the meaning

- Keep each hedge. "The request may have failed" does not become "the request failed".
- Do not add facts. A rewrite that adds a cause or a number is a different text.
- Keep each condition, limit, and number, even when the sentence becomes longer.
- Stop when the sentence has one meaning. A shorter sentence is not always clearer.

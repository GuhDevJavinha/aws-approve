import { GetCommand, PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import type { SavedExam, SavedExamSummary } from "@/types/exam-history";
import { bestScoreBySlug } from "@/lib/exam/saved-exam";
import { getDynamo } from "./client";

const SUMMARY_FIELDS = [
  "id",
  "simuladoSlug",
  "title",
  "examCode",
  "completedAt",
  "scorePercent",
  "correctCount",
  "answeredCount",
  "totalCount",
  "passingScore",
  "passed",
  "elapsedSeconds",
] as const satisfies readonly (keyof SavedExamSummary)[];

export async function putSavedExam(userId: string, exam: SavedExam): Promise<void> {
  const { client, historyTableName } = getDynamo();
  await client.send(new PutCommand({ TableName: historyTableName, Item: { userId, ...exam } }));
}

export async function listSavedExams(userId: string): Promise<SavedExamSummary[]> {
  const { client, historyTableName } = getDynamo();
  const exams: SavedExamSummary[] = [];
  let exclusiveStartKey: Record<string, unknown> | undefined;

  do {
    const page = await client.send(
      new QueryCommand({
        TableName: historyTableName,
        KeyConditionExpression: "userId = :userId",
        ExpressionAttributeValues: { ":userId": userId },
        ProjectionExpression: SUMMARY_FIELDS.map((field) => `#${field}`).join(", "),
        ExpressionAttributeNames: Object.fromEntries(SUMMARY_FIELDS.map((field) => [`#${field}`, field])),
        ScanIndexForward: false,
        ExclusiveStartKey: exclusiveStartKey,
      })
    );
    exams.push(...((page.Items ?? []) as SavedExamSummary[]));
    exclusiveStartKey = page.LastEvaluatedKey;
  } while (exclusiveStartKey);

  return exams;
}

export async function getSavedExam(userId: string, id: string): Promise<SavedExam | undefined> {
  const { client, historyTableName } = getDynamo();
  const { Item } = await client.send(new GetCommand({ TableName: historyTableName, Key: { userId, id } }));
  return Item as SavedExam | undefined;
}

export async function getBestScores(userId: string): Promise<Record<string, number>> {
  try {
    return bestScoreBySlug(await listSavedExams(userId));
  } catch (error) {
    console.error("Falha ao ler o histórico de provas", error);
    return {};
  }
}

import { expect, test } from "@playwright/test";
import { collectPageErrors } from "./helpers";

test.describe("教科書", () => {
  // Pyodide を読み込まずに描けることが、この画面の要件そのもの。
  // 待たずに全節が出ることを、ここで固定する。
  test("Pyodide を待たずに全節が描画されること", async ({ page }) => {
    const errors = collectPageErrors(page);
    await page.goto("/learn", { waitUntil: "domcontentloaded" });

    for (const label of [
      "読めるものと、読めないもの",
      "切り分けたもの",
      "組み合わせたもの",
      "並べ直したもの",
      "出したものは、どこに出すのか",
      "読んでいるのは、誰か",
      "同じ名前でも、止まった場所は違う",
      "おわりに",
    ]) {
      await expect(page.locator(`section[aria-label="${label}"]`)).toBeVisible({ timeout: 5_000 });
    }

    expect(errors).toHaveLength(0);
  });

  test("押すと機械語が現れること", async ({ page }) => {
    // 押す操作を伴うので、ハイドレーションが済むまで待つ
    await page.goto("/learn", { waitUntil: "load" });
    const machineCode = page.locator(".gap__machine");
    await expect(machineCode).toBeHidden();

    const reveal = page.getByRole("button", { name: "コンピュータが実行しているものを見る" });
    // 他のテストが Pyodide を読み込んでいる間はハイドレーションが遅れるため、
    // 押しても反応しないことがある。現れるまで押し直す。
    await expect(async () => {
      await reveal.click();
      await expect(machineCode).toBeVisible({ timeout: 1_000 });
    }).toPass({ timeout: 20_000 });

    // 生成データ（objdump の実出力）の先頭がそのまま出ていること
    await expect(machineCode).toContainText("push");
    await expect(machineCode).toContainText("%r15");
  });

  test("二とおりの計算を試すと、木が現れること", async ({ page }) => {
    await page.goto("/learn", { waitUntil: "load" });
    const grouping = page.locator('section[aria-label="組み合わせたもの"]');
    // 計算の途中式にも同じ数が出るため、答えの枠だけを見る
    const answers = grouping.locator(".grouping__answer");

    await expect(async () => {
      await grouping.getByRole("button", { name: "左から順に計算する" }).click();
      await expect(answers).toHaveText(["14"], { timeout: 1_000 });
    }).toPass({ timeout: 20_000 });

    await grouping.getByRole("button", { name: "かけ算を先に計算する" }).click();
    // 同じ並びから別々の答えが出る、というのがこの節の要点
    await expect(answers).toHaveText(["14", "11"]);

    // 答えが割れて初めて木が出る
    await expect(grouping.locator(".tree__svg")).toBeVisible();
  });
});

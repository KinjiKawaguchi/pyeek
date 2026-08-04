import { expect, test } from "@playwright/test";
import { collectPageErrors } from "./helpers";

// ここではパスを直書きする。shared/config の定数を使うと、定数を書き換えた
// ときにテストも一緒に動いてしまい、利用者から見た URL を固定する役目を
// 果たせなくなる。

test.describe("入口とルーティング", () => {
  test("ルートに入口が表示され、二つの行き先へ分岐できること", async ({ page }) => {
    const errors = collectPageErrors(page);
    await page.goto("/", { waitUntil: "networkidle" });

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: /読んでみる/ })).toBeVisible();
    await expect(page.getByRole("link", { name: /自分の書いたコードで試す/ })).toBeVisible();

    expect(errors).toHaveLength(0);
  });

  test("入口から教科書へ移動できること", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await page.getByRole("link", { name: /読んでみる/ }).click();

    await expect(page).toHaveURL(/\/learn$/);
    await expect(page.locator('section[aria-label="読めるものと、読めないもの"]')).toBeVisible();
  });

  test("入口からプレイグラウンドへ移動できること", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await page.getByRole("link", { name: /自分の書いたコードで試す/ }).click();

    await expect(page).toHaveURL(/\/playground$/);
  });

  test("教科書の結びからプレイグラウンドへ移動できること", async ({ page }) => {
    await page.goto("/learn", { waitUntil: "load" });
    await page.getByRole("link", { name: /自分で書いて試してみる/ }).click();

    await expect(page).toHaveURL(/\/playground$/);
  });

  // プレイグラウンドが / にあった頃の共有リンクが SNS やチャットに残っている。
  // 書き換えられない以上、受け取り側で送り直せることを担保しておく。
  test("旧いパスの共有リンクがプレイグラウンドへ送られ、コードが復元されること", async ({
    page,
  }) => {
    await page.goto("/playground", { waitUntil: "networkidle" });
    await page.locator("textarea").fill("x = 1");
    await page.waitForTimeout(1_000); // URL 同期のデバウンス待ち
    const code = new URL(page.url()).searchParams.get("code");
    expect(code).toBeTruthy();

    await page.goto(`/?code=${encodeURIComponent(code ?? "")}`, { waitUntil: "networkidle" });

    await expect(page).toHaveURL(/\/playground\?code=/);
    await expect(page.locator("textarea")).toHaveValue("x = 1");
  });
});

import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { listCategories, listQuestions } from "@/lib/queries/admin";
import { QuestionManager } from "./question-manager";
import { ImportExcel } from "./excel-and-media";

export const metadata: Metadata = { title: "Bank Soal" };
export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

export default async function AdminSoalPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; search?: string; difficulty?: string; page?: string }>;
}) {
  await requireAdmin("questions.read");
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);

  const [categories, { items, total }] = await Promise.all([
    listCategories(),
    listQuestions({
      category: sp.category,
      search: sp.search,
      difficulty: sp.difficulty,
      limit: PAGE_SIZE,
      offset: (page - 1) * PAGE_SIZE,
    }),
  ]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="hd text-2xl font-extrabold">Bank Soal</h1>
        <p className="text-slate-500">Kelola soal TWK, TIU, dan TKP beserta bobot nilainya.</p>
      </div>
      <ImportExcel />
      <QuestionManager
        categories={categories.map((c) => ({ code: c.code, name: c.name }))}
        items={items}
        total={total}
        filters={{
          category: sp.category,
          search: sp.search,
          difficulty: sp.difficulty,
          page,
          pageSize: PAGE_SIZE,
        }}
      />
    </div>
  );
}
import { and, desc, eq, inArray, isNotNull, isNull } from "drizzle-orm";
import { schema, type Db } from "./db";

/**
 * The Problem Universe: everything public about the newest Problems, as one network.
 *
 *   problem ── tag      the Problem is tagged with it
 *   problem ── person   that person posted it ("posted") or faces it too ("faces")
 *   problem ── clan     the Clan opened a Room for it ("working")
 *
 * Node ids are prefixed by kind ("problem:…", "tag:…") so different kinds never collide.
 * Only facts already public elsewhere are included: Room contents stay private.
 */
export type UniverseNodeKind = "problem" | "tag" | "person" | "clan";
export type UniverseLinkKind = "tagged" | "posted" | "faces" | "working";

export type UniverseNode = {
  id: string;
  kind: UniverseNodeKind;
  label: string;
  /** Where clicking the node goes, when it has a page of its own. */
  href: string | null;
  /** Number of links touching the node: hubs are the most connected. */
  degree: number;
  /** Problems only. */
  facingCount?: number;
};

export type UniverseLink = { source: string; target: string; kind: UniverseLinkKind };
export type UniverseGraph = { nodes: UniverseNode[]; links: UniverseLink[] };

export const UNIVERSE_DEFAULT_LIMIT = 300;

export async function getUniverseGraph(db: Db, options: { limit?: number } = {}): Promise<UniverseGraph> {
  const { problems, problemTags, tags, users, contributions, rooms, clans } = schema;

  const problemRows = await db
    .select({ id: problems.id, title: problems.title, authorId: problems.authorId, authorName: users.name })
    .from(problems)
    .innerJoin(users, eq(users.id, problems.authorId))
    .where(isNull(problems.hiddenAt))
    .orderBy(desc(problems.createdAt), desc(problems.id))
    .limit(options.limit ?? UNIVERSE_DEFAULT_LIMIT);
  if (problemRows.length === 0) return { nodes: [], links: [] };
  const ids = problemRows.map((p) => p.id);

  const [tagRows, facingRows, roomRows] = await Promise.all([
    db
      .select({ problemId: problemTags.problemId, name: tags.name })
      .from(problemTags)
      .innerJoin(tags, eq(tags.id, problemTags.tagId))
      .where(inArray(problemTags.problemId, ids)),
    db
      .select({ problemId: contributions.problemId, userId: users.id, name: users.name })
      .from(contributions)
      .innerJoin(users, eq(users.id, contributions.userId))
      .where(inArray(contributions.problemId, ids)),
    db
      .selectDistinct({ problemId: rooms.problemId, slug: clans.slug, name: clans.name, clanId: clans.id })
      .from(rooms)
      .innerJoin(clans, eq(clans.id, rooms.clanId))
      .where(and(isNotNull(rooms.problemId), inArray(rooms.problemId, ids))),
  ]);

  const nodes = new Map<string, UniverseNode>();
  const links: UniverseLink[] = [];
  const addNode = (node: Omit<UniverseNode, "degree">) => {
    if (!nodes.has(node.id)) nodes.set(node.id, { ...node, degree: 0 });
  };
  const link = (source: string, target: string, kind: UniverseLinkKind) => {
    links.push({ source, target, kind });
    nodes.get(source)!.degree++;
    nodes.get(target)!.degree++;
  };

  const facingCount = new Map<string, number>();
  for (const f of facingRows) facingCount.set(f.problemId, (facingCount.get(f.problemId) ?? 0) + 1);

  for (const p of problemRows) {
    const id = `problem:${p.id}`;
    addNode({ id, kind: "problem", label: p.title, href: `/problems/${p.id}`, facingCount: facingCount.get(p.id) ?? 0 });
    addNode({ id: `person:${p.authorId}`, kind: "person", label: p.authorName, href: null });
    link(`person:${p.authorId}`, id, "posted");
  }
  for (const t of tagRows) {
    addNode({ id: `tag:${t.name}`, kind: "tag", label: `#${t.name}`, href: null });
    link(`tag:${t.name}`, `problem:${t.problemId}`, "tagged");
  }
  for (const f of facingRows) {
    addNode({ id: `person:${f.userId}`, kind: "person", label: f.name, href: null });
    link(`person:${f.userId}`, `problem:${f.problemId}`, "faces");
  }
  for (const r of roomRows) {
    addNode({ id: `clan:${r.clanId}`, kind: "clan", label: r.name, href: `/clans/${r.slug}` });
    link(`clan:${r.clanId}`, `problem:${r.problemId}`, "working");
  }

  return { nodes: [...nodes.values()], links };
}

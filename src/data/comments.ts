export interface Comment {
  id: string;
  pickId: string;
  parentId: string | null;
  author: {
    initials: string;
    name: string;
    handle: string;
  };
  body: string;
  postedAt: string;
  likes: number;
}

export interface CommentNode extends Comment {
  children: CommentNode[];
}

export function buildCommentTree(flat: Comment[]): CommentNode[] {
  const byId = new Map<string, CommentNode>();
  for (const c of flat) byId.set(c.id, { ...c, children: [] });

  const roots: CommentNode[] = [];
  for (const c of flat) {
    const node = byId.get(c.id)!;
    if (c.parentId && byId.has(c.parentId)) {
      byId.get(c.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  }
  return roots;
}
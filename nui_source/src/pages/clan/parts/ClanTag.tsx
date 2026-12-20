export function ClanTag({ tag, color }: { tag?: string; color?: string }) {
    if (!tag) return null;

    return <span className="clan-tag v-caps" style={{ color }}>[{tag}]</span>;
}

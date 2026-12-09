
"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import type { CSSProperties } from "react";

import Tree from "@/public/images/tree.png";
import styles from "./family-tree.module.css";

/* ================= TYPES ================= */

interface MemberRow {
  id: string;
  name: string;
  role: string | null;
  generation: number | null;
  avatar_url: string | null;
  avatar_path: string | null;
  created_at: string | null;
}

interface TreePosition {
  left: string;
  top: string;
}

/* ================= BRANCH PATHS ================= */

// const BRANCHES = [
//   { start: [47, 43], end: [8, 28] },   // Left upper
//   { start: [53, 43], end: [92, 28] },  // Right upper

//   { start: [47, 38], end: [29, 9] },   // Left top
//   { start: [53, 38], end: [71, 9] },   // Right top

//   { start: [46, 49], end: [3, 43] },   // Left middle
//   { start: [54, 49], end: [97, 43] },  // Right middle

//   { start: [46, 55], end: [8, 62] },   // Left lower
//   { start: [54, 55], end: [92, 62] },  // Right lower
// ];


const BRANCHES = [
  // OUTER UPPER BRANCHES
  { start: [47, 43], end: [8, 28] },    // Left upper
  { start: [53, 43], end: [92, 28] },   // Right upper

  // INNER UPPER BRANCHES
  { start: [44, 45], end: [35, 14] },   // Inner left upper
  { start: [56, 45], end: [65, 14] },   // Inner right upper

  // TOP BRANCHES
  { start: [47, 38], end: [29, 9] },    // Left top
  { start: [53, 38], end: [71, 9] },    // Right top

  // INNER MIDDLE BRANCHES
  { start: [44, 51], end: [37, 32] },   // Inner left middle
  { start: [56, 51], end: [63, 32] },   // Inner right middle

  // OUTER MIDDLE BRANCHES
  { start: [46, 49], end: [3, 43] },    // Left middle
  { start: [54, 49], end: [97, 43] },   // Right middle

  // LOWER BRANCHES
  { start: [46, 55], end: [8, 62] },    // Left lower
  { start: [54, 55], end: [92, 62] },   // Right lower
];


function generateTreePositions(count: number): TreePosition[] {
  if (count === 0) return [];

  const branchCount = BRANCHES.length;

  // Calculate how many members each branch should accommodate.
  const positionsPerBranch = Math.ceil(count / branchCount);

  const positions: TreePosition[] = [];

  // Distribute members across branches before filling any branch again.
  for (let i = 0; i < count; i++) {

    // Alternate between left and right branches.
    const branchIndex = i % branchCount;

    // Determine the position along the selected branch.
    const slot = Math.floor(i / branchCount);

    const branch = BRANCHES[branchIndex];

    const t =
      positionsPerBranch === 1
        ? 0.62
        : 0.34 +
          (slot / (positionsPerBranch - 1)) * 0.56;

    const [startX, startY] = branch.start;
    const [endX, endY] = branch.end;

    const x = startX + (endX - startX) * t;
    const y = startY + (endY - startY) * t;

    // Slight alternating vertical adjustment.
    const offset = slot % 2 === 0 ? -1.3 : 1.3;

    positions.push({
      left: `${x}%`,
      top: `${y + offset}%`,
    });
  }

  return positions;
}

/* ================= COLOUR PALETTE ================= */

const RING_COLORS = [
  "#00C9A7",
  "#FFB703",
  "#FF5C8A",
  "#7B61FF",
  "#00A8E8",
  "#F97316",
  "#A3E635",
  "#EC4899",
  "#38BDF8",
  "#FACC15",
];

/* ================= MAIN COMPONENT ================= */

export default function FamilyTreeSection() {
  const router = useRouter();

  const [members, setMembers] = useState<MemberRow[]>([]);
  const [loading, setLoading] = useState(true);

  /* Fetch members using your existing API endpoint */

  useEffect(() => {
    let active = true;

    const fetchMembers = async () => {
      try {
        const res = await fetch("/api/members", {
          credentials: "include",
        });

        if (res.status === 401) {
          router.replace("/auth/login");
          return;
        }

        if (!res.ok) {
          throw new Error("Unable to fetch family members");
        }

        const data: MemberRow[] = await res.json();

        if (active) {
          setMembers(data ?? []);
        }
      } catch (error) {
        console.error("Family tree error:", error);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchMembers();

    return () => {
      active = false;
    };
  }, [router]);

  /* Generate balanced positions whenever member count changes */

  const positions = useMemo(
    () => generateTreePositions(members.length),
    [members.length]
  );

  /* Adjust ring size according to member count */

  const ringSize =
    members.length <= 12
      ? 54
      : members.length <= 24
      ? 46
      : members.length <= 40
      ? 38
      : 32;

  return (
    <section className={styles.tree}>

      <div className={styles.heading}>
        <span className={styles.eyebrow}>OUR ROOTS • OUR STORY</span>

        <h2>Our Family Tree</h2>

        <p>
          Every branch tells a story. Every member carries a legacy.
        </p>
      </div>

      <div className={styles.treeStage}>

        {/* MAIN TREE IMAGE */}

        <Image
          src={Tree}
          alt="Our family tree"
          fill
          priority
          sizes="(max-width: 768px) 100vw, 95vw"
          className={styles.treeImage}
        />

        {/* FAMILY MEMBER RINGS */}

        <div className={styles.membersLayer}>

          {members.map((member, index) => {
            const position = positions[index];

            if (!position) return null;

            const color = RING_COLORS[index % RING_COLORS.length];

            const style = {
              left: position.left,
              top: position.top,
              "--ring-color": color,
              "--ring-size": `${ringSize}px`,
              "--animation-delay": `${(index % 12) * 0.08}s`,
            } as CSSProperties;

            const initials = member.name
              .trim()
              .split(/\s+/)
              .slice(0, 2)
              .map((part) => part[0])
              .join("")
              .toUpperCase();

            return (
              <button
                key={member.id}
                type="button"
                className={styles.memberRing}
                style={style}
                title={`${member.name} – ${member.role ?? "Family Member"}`}
                aria-label={`View ${member.name}'s profile`}
                onClick={() =>
                  router.push(`/basic/members/${member.id}`)
                }
              >

                <span className={styles.avatarWrapper}>

                  {member.avatar_url ? (
                    <Image
                      src={member.avatar_url}
                      alt={member.name}
                      fill
                      sizes="60px"
                      unoptimized
                      className={styles.avatar}
                    />
                  ) : (
                    <span className={styles.initials}>
                      {initials}
                    </span>
                  )}

                </span>

                <span className={styles.memberName}>
                  {member.name}
                </span>

              </button>
            );
          })}

        </div>

      </div>

      {/* FOOTER INFORMATION */}

      <div className={styles.treeFooter}>
        <span>
          {loading ? "Growing our family tree..." :
            `${members.length} Family Members`}
        </span>

        <span className={styles.footerDivider}>✦</span>

        <span>One Family. One Legacy.</span>
      </div>

    </section>
  );
}

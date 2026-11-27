"use client";

import { use } from "react";
import { IssueDetailRoute } from "@tianfu/views/issues/components";
import { ErrorBoundary } from "@tianfu/ui/components/common/error-boundary";

export default function IssueDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return (
    <ErrorBoundary resetKeys={[id]}>
      <IssueDetailRoute routeId={id} />
    </ErrorBoundary>
  );
}

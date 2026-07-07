import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import {
  resourceListQuerySchema,
  resourceListResponseSchema,
  type ResourceCreateInput,
  type ResourceListQuery,
  type ResourceResponse,
  type ResourceUpdateInput,
} from "@/lib/schemas/resource";

type DbResource = {
  id: string;
  name: string;
  type: ResourceResponse["type"];
  subject: string | null;
  goalId: string | null;
  link: string | null;
  totalDuration: number | null;
  totalPages: number | null;
  totalQuestions: number | null;
  currentProgress: string;
  rating: ResourceResponse["rating"];
  includedInPlan: boolean;
  createdAt: Date;
  updatedAt: Date;
  goal: {
    id: string;
    name: string;
  } | null;
};

const resourceInclude = {
  goal: {
    select: {
      id: true,
      name: true,
    },
  },
} satisfies Prisma.LearningResourceInclude;

export function serializeResource(resource: DbResource): ResourceResponse {
  return {
    ...resource,
    createdAt: resource.createdAt.toISOString(),
    updatedAt: resource.updatedAt.toISOString(),
  };
}

export function buildResourceWhere(query: ResourceListQuery): Prisma.LearningResourceWhereInput {
  return {
    type: query.type,
    goalId: query.goalId,
    includedInPlan: query.includedInPlan,
  };
}

export function toResourceMutationData(
  input: ResourceCreateInput | ResourceUpdateInput,
): Prisma.LearningResourceUncheckedCreateInput | Prisma.LearningResourceUncheckedUpdateInput {
  const data: Record<string, unknown> = {
    ...input,
  };

  for (const key of ["subject", "goalId", "link"] as const) {
    if (key in data && data[key] === "") {
      data[key] = null;
    }
  }

  return data as
    | Prisma.LearningResourceUncheckedCreateInput
    | Prisma.LearningResourceUncheckedUpdateInput;
}

export async function getResourceList(input: unknown = {}) {
  const query = resourceListQuerySchema.parse(input);
  const resources = await prisma.learningResource.findMany({
    where: buildResourceWhere(query),
    include: resourceInclude,
    orderBy: [{ includedInPlan: "desc" }, { updatedAt: "desc" }],
  });

  return resourceListResponseSchema.parse({
    resources: resources.map(serializeResource),
  });
}

export async function createResource(input: ResourceCreateInput) {
  const resource = await prisma.learningResource.create({
    data: toResourceMutationData(input) as Prisma.LearningResourceUncheckedCreateInput,
    include: resourceInclude,
  });

  return serializeResource(resource);
}

export async function updateResource(id: string, input: ResourceUpdateInput) {
  const resource = await prisma.learningResource.update({
    where: { id },
    data: toResourceMutationData(input) as Prisma.LearningResourceUncheckedUpdateInput,
    include: resourceInclude,
  });

  return serializeResource(resource);
}

export async function deleteResource(id: string) {
  await prisma.learningResource.delete({
    where: { id },
  });

  return { id, deleted: true };
}

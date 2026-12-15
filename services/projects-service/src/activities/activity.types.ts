export interface CreateActivityInput {
  name: string;
  budgetAtCompletion: number;
  plannedProgressPercent: number;
  actualProgressPercent: number;
  actualCost: number;
}

export type UpdateActivityInput = Partial<CreateActivityInput>;

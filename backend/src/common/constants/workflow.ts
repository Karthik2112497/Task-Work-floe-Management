export enum TaskStatusEnum {
  TO_DO = 'TO_DO',
  TASK_ASSIGNED = 'TASK_ASSIGNED',
  TASK_REJECTED = 'TASK_REJECTED',
  WIP = 'WIP',
  QA = 'QA',
  DONE = 'DONE',
}

export const WORKFLOW_TRANSITIONS = {
  [TaskStatusEnum.TO_DO]: [
    TaskStatusEnum.TASK_ASSIGNED,
    TaskStatusEnum.TASK_REJECTED,
  ],
  [TaskStatusEnum.TASK_ASSIGNED]: [TaskStatusEnum.WIP],
  [TaskStatusEnum.WIP]: [TaskStatusEnum.QA],
  [TaskStatusEnum.QA]: [TaskStatusEnum.DONE],
};
  
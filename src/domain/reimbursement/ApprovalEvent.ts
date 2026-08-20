import { TenantScopedEntity } from '../common/TenantScopedEntity.ts';
import { ApprovalAction, ApprovalStage, SubmissionStatus } from './SubmissionStatus.ts';
import { ValidationError } from '../errors/DomainError.ts';

export interface ApprovalEventProps {
  id: string;
  organizationId: string;
  submissionId: string;
  actorMemberId: string;
  action: ApprovalAction;
  stage: ApprovalStage;
  previousStatus: SubmissionStatus;
  newStatus: SubmissionStatus;
  notes?: string | null;
  createdAt?: Date;
}

export class ApprovalEvent extends TenantScopedEntity<string> {
  private readonly _submissionId: string;
  private readonly _actorMemberId: string;
  private readonly _action: ApprovalAction;
  private readonly _stage: ApprovalStage;
  private readonly _previousStatus: SubmissionStatus;
  private readonly _newStatus: SubmissionStatus;
  private readonly _notes: string | null;

  constructor(props: ApprovalEventProps) {
    super(props.id, props.organizationId, props.createdAt);
    if (!props.submissionId) throw new ValidationError('ApprovalEvent must have a submissionId.');
    if (!props.actorMemberId) throw new ValidationError('ApprovalEvent must have an actorMemberId.');

    this._submissionId = props.submissionId;
    this._actorMemberId = props.actorMemberId;
    this._action = props.action;
    this._stage = props.stage;
    this._previousStatus = props.previousStatus;
    this._newStatus = props.newStatus;
    this._notes = props.notes ?? null;
  }

  public get submissionId(): string {
    return this._submissionId;
  }

  public get actorMemberId(): string {
    return this._actorMemberId;
  }

  public get action(): ApprovalAction {
    return this._action;
  }

  public get stage(): ApprovalStage {
    return this._stage;
  }

  public get previousStatus(): SubmissionStatus {
    return this._previousStatus;
  }

  public get newStatus(): SubmissionStatus {
    return this._newStatus;
  }

  public get notes(): string | null {
    return this._notes;
  }
}

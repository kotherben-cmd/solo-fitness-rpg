export type KeypointName =
  | 'nose' | 'left_shoulder' | 'right_shoulder' | 'left_elbow' | 'right_elbow'
  | 'left_wrist' | 'right_wrist' | 'left_hip' | 'right_hip'
  | 'left_knee' | 'right_knee' | 'left_ankle' | 'right_ankle';

export type Keypoint = { x: number; y: number; score: number };
/** One pose frame, coordinates in image space (y grows downwards). */
export type PoseFrame = Partial<Record<KeypointName, Keypoint>>;

export type ExerciseId = 'pushup' | 'squat' | 'situp';

/** Joint angles in degrees (0-180) and posture values extracted from a frame. */
export type Measurements = {
  /** primary joint angle driving the rep (elbow, knee, hip) */
  primary: number;
  /** form value that must stay inside a range during the rep (body line, torso lean) */
  form: number;
};

export type RepEvent = {
  type: 'rep';
  valid: boolean;
  /** 0-100 technique score for this rep */
  score: number;
  issues: string[];
};

export interface AssessmentScores {
  reba: {
    final_score: number;
    risk_level: string;
    recommended_action: string;
    components: {
      trunk_score: number;
      neck_score: number;
      upper_arm_score: number;
    };
  };
  rula: {
    final_score: number;
    risk_level: string;
    recommended_action: string;
    components: {
      table_a: number;
      table_b: number;
    };
  };
  niosh: {
    rwl: number;
    lifting_index: number;
    risk_level: string;
  };
  recommendations: string[];
}

export interface VideoTimelineFrame {
  timestamp: number;
  frame: number;
  reba: number;
  rula: number;
}

export interface VideoAnalysisData {
  total_duration: number;
  average_reba: number;
  peak_reba: number;
  timeline: VideoTimelineFrame[];
}

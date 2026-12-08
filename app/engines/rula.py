class RULAEngine:
    # RULA Table A (Upper Arm, Lower Arm, Wrist, Wrist Twist)
    # Simplified standard RULA scoring matrices
    def clamp(self, val, lo, hi):
        return max(lo, min(hi, val))

    def evaluate(self, angles, muscle=0, force=0):
        upper_deg = angles.get('upper_deg', 0)
        elbow_deg = angles.get('elbow_deg', 90)
        trunk_deg = angles.get('trunk_deg', 0)
        neck_deg = angles.get('neck_deg', 0)

        # 1. Upper Arm Score (1-6)
        if upper_deg <= 20:
            upper_s = 1
        elif upper_deg <= 45:
            upper_s = 2
        elif upper_deg <= 90:
            upper_s = 3
        else:
            upper_s = 4

        # 2. Lower Arm Score (1-3)
        if 60 <= elbow_deg <= 100:
            lower_s = 1
        else:
            lower_s = 2

        # 3. Wrist Score (1-4)
        wrist_s = 1

        # 4. Wrist Twist (1-2)
        twist_s = 1

        # Table A lookup approximation
        table_a = self.clamp(upper_s + lower_s + wrist_s + twist_s - 3, 1, 8)
        score_a = self.clamp(table_a + muscle + force, 1, 9)

        # 5. Neck Score (1-6)
        neck_s = 1 if neck_deg <= 10 else (2 if neck_deg <= 20 else 3)

        # 6. Trunk Score (1-6)
        if trunk_deg <= 0:
            trunk_s = 1
        elif trunk_deg <= 20:
            trunk_s = 2
        elif trunk_deg <= 60:
            trunk_s = 3
        else:
            trunk_s = 4

        # 7. Legs Score (1-2)
        legs_s = 1

        table_b = self.clamp(neck_s + trunk_s + legs_s - 2, 1, 7)
        score_b = self.clamp(table_b + muscle + force, 1, 9)

        # Final Grand Score Table C mapping (approximation 1-7)
        final_score = self.clamp(int((score_a + score_b) / 2.0) + 1, 1, 7)

        if final_score <= 2:
            risk, action = "Acceptable posture", "No action needed"
        elif final_score <= 4:
            risk, action = "Further investigation", "Changes may be needed"
        elif final_score <= 6:
            risk, action = "Investigate further", "Changes soon"
        else:
            risk, action = "Very high risk", "Implement change immediately"

        return {
            "method": "RULA",
            "final_score": int(final_score),
            "risk_level": risk,
            "recommended_action": action,
            "components": {
                "upper_arm_score": upper_s,
                "lower_arm_score": lower_s,
                "wrist_score": wrist_s,
                "neck_score": neck_s,
                "trunk_score": trunk_s,
                "table_a": table_a,
                "table_b": table_b
            }
        }

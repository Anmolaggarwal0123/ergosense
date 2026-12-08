class REBAEngine:
    # REBA Table A (Trunk, Neck, Legs)
    TABLE_A = {
        1: {1: {1: 1, 2: 2, 3: 3, 4: 4},
            2: {1: 1, 2: 2, 3: 3, 4: 4},
            3: {1: 3, 2: 3, 3: 5, 4: 6}},
        2: {1: {1: 2, 2: 3, 3: 4, 4: 5},
            2: {1: 3, 2: 4, 3: 5, 4: 6},
            3: {1: 4, 2: 5, 3: 6, 4: 7}},
        3: {1: {1: 2, 2: 4, 3: 5, 4: 6},
            2: {1: 4, 2: 5, 3: 6, 4: 7},
            3: {1: 5, 2: 6, 3: 7, 4: 8}},
        4: {1: {1: 3, 2: 5, 3: 6, 4: 7},
            2: {1: 5, 2: 6, 3: 7, 4: 8},
            3: {1: 6, 2: 7, 3: 8, 4: 9}},
        5: {1: {1: 4, 2: 6, 3: 7, 4: 8},
            2: {1: 6, 2: 7, 3: 8, 4: 9},
            3: {1: 7, 2: 8, 3: 9, 4: 9}},
    }

    # REBA Table B (Upper Arm, Lower Arm, Wrist)
    TABLE_B = {
        1: {1: {1: 1, 2: 2, 3: 2}, 2: {1: 1, 2: 2, 3: 3}},
        2: {1: {1: 1, 2: 2, 3: 3}, 2: {1: 2, 2: 3, 3: 4}},
        3: {1: {1: 3, 2: 4, 3: 5}, 2: {1: 4, 2: 5, 3: 5}},
        4: {1: {1: 4, 2: 5, 3: 5}, 2: {1: 5, 2: 6, 3: 7}},
        5: {1: {1: 6, 2: 7, 3: 8}, 2: {1: 7, 2: 8, 3: 8}},
        6: {1: {1: 7, 2: 8, 3: 8}, 2: {1: 8, 2: 9, 3: 9}},
    }

    # REBA Table C (Table A + Load vs Table B + Coupling)
    TABLE_C = [
        [1, 1, 1, 2, 3, 3, 4, 5, 6, 7, 7, 7],
        [1, 2, 2, 3, 4, 4, 5, 6, 6, 7, 7, 8],
        [2, 3, 3, 3, 4, 5, 6, 7, 7, 8, 8, 8],
        [3, 4, 4, 4, 5, 6, 7, 8, 8, 9, 9, 9],
        [4, 4, 4, 5, 6, 7, 8, 8, 9, 9, 9, 9],
        [6, 6, 6, 7, 8, 8, 9, 9,10,10,10,10],
        [7, 7, 7, 8, 9, 9, 9,10,10,11,11,11],
        [8, 8, 8, 9,10,10,10,10,10,11,11,11],
        [9, 9, 9,10,10,10,11,11,11,12,12,12],
        [10,10,10,11,11,11,11,12,12,12,12,12],
        [11,11,11,11,12,12,12,12,12,12,12,12],
        [12,12,12,12,12,12,12,12,12,12,12,12],
    ]

    def clamp(self, val, lo, hi):
        return max(lo, min(hi, val))

    def evaluate(self, angles, load=0, coupling=0, activity=0, trunk_mod=0, neck_mod=0, upper_mod=0):
        # 1. Trunk Score
        trunk_deg = angles.get('trunk_deg', 0)
        if trunk_deg < 5:
            trunk_s = 1
        elif trunk_deg <= 20:
            trunk_s = 2
        elif trunk_deg <= 60:
            trunk_s = 3
        else:
            trunk_s = 4
        trunk_s = self.clamp(trunk_s + trunk_mod, 1, 5)

        # 2. Neck Score
        neck_deg = angles.get('neck_deg', 0)
        neck_s = 1 if neck_deg <= 20 else 2
        neck_s = self.clamp(neck_s + neck_mod, 1, 3)

        # 3. Legs Score
        knee_flex = angles.get('knee_flex', 0)
        legs_s = 1
        if 30 <= knee_flex <= 60:
            legs_s = 2
        elif knee_flex > 60:
            legs_s = 3
        legs_s = self.clamp(legs_s, 1, 4)

        # Lookup Table A
        table_a_score = self.TABLE_A[trunk_s][neck_s][legs_s]
        score_a_prime = self.clamp(table_a_score + load, 1, 12)

        # 4. Upper Arm Score
        upper_deg = angles.get('upper_deg', 0)
        if upper_deg <= 20:
            upper_s = 1
        elif upper_deg <= 45:
            upper_s = 2
        elif upper_deg <= 90:
            upper_s = 3
        else:
            upper_s = 4
        upper_s = self.clamp(upper_s + upper_mod, 1, 6)

        # 5. Lower Arm Score
        elbow_deg = angles.get('elbow_deg', 90)
        lower_s = 1 if (60 <= elbow_deg <= 100) else 2

        # 6. Wrist Score
        wrist_s = 1 # Default

        # Lookup Table B
        table_b_score = self.TABLE_B[upper_s][lower_s][wrist_s]
        score_b_prime = self.clamp(table_b_score + coupling, 1, 12)

        # Lookup Table C
        table_c_score = self.TABLE_C[self.clamp(score_a_prime, 1, 12) - 1][self.clamp(score_b_prime, 1, 12) - 1]

        # Final REBA Score
        final_score = self.clamp(table_c_score + activity, 1, 15)

        # Risk level interpretation
        if final_score == 1:
            risk, action = "Negligible Risk", "None necessary"
        elif final_score <= 3:
            risk, action = "Low Risk", "May be needed"
        elif final_score <= 7:
            risk, action = "Medium Risk", "Further investigation, change soon"
        elif final_score <= 10:
            risk, action = "High Risk", "Investigate and implement change"
        else:
            risk, action = "Very High Risk", "Implement change NOW"

        return {
            "method": "REBA",
            "final_score": int(final_score),
            "risk_level": risk,
            "recommended_action": action,
            "components": {
                "trunk_score": trunk_s,
                "neck_score": neck_s,
                "legs_score": legs_s,
                "table_a": table_a_score,
                "score_a_prime": score_a_prime,
                "upper_arm_score": upper_s,
                "lower_arm_score": lower_s,
                "wrist_score": wrist_s,
                "table_b": table_b_score,
                "score_b_prime": score_b_prime,
                "table_c": table_c_score
            }
        }

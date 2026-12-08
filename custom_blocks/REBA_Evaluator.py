from studio.custom_block import *
try:
    import math
except Exception:
    math = None


class REBA_Evaluator(Block):
    op_code = 'REBA_Evaluator'

    # ----------------------------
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

    TABLE_B = {
        1: {1: {1: 1, 2: 2, 3: 2}, 2: {1: 1, 2: 2, 3: 3}},
        2: {1: {1: 1, 2: 2, 3: 3}, 2: {1: 2, 2: 3, 3: 4}},
        3: {1: {1: 3, 2: 4, 3: 5}, 2: {1: 4, 2: 5, 3: 5}},
        4: {1: {1: 4, 2: 5, 3: 5}, 2: {1: 5, 2: 6, 3: 7}},
        5: {1: {1: 6, 2: 7, 3: 8}, 2: {1: 7, 2: 8, 3: 8}},
        6: {1: {1: 7, 2: 8, 3: 8}, 2: {1: 8, 2: 9, 3: 9}},
    }

    TABLE_C = {
        1:  [1, 1, 1, 2, 3, 3, 4, 5, 6, 7, 7, 7],
        2:  [1, 2, 2, 3, 4, 4, 5, 6, 6, 7, 7, 8],
        3:  [2, 3, 3, 3, 4, 5, 6, 7, 7, 8, 8, 8],
        4:  [3, 4, 4, 4, 5, 6, 7, 8, 8, 9, 9, 9],
        5:  [4, 4, 4, 5, 6, 7, 8, 8, 9, 9, 9, 9],
        6:  [6, 6, 6, 7, 8, 8, 9, 9,10,10,10,10],
        7:  [7, 7, 7, 8, 9, 9, 9,10,10,11,11,11],
        8:  [8, 8, 8, 9,10,10,10,10,10,11,11,11],
        9:  [9, 9, 9,10,10,10,11,11,11,12,12,12],
        10: [10,10,10,11,11,11,11,12,12,12,12,12],
        11: [11,11,11,11,12,12,12,12,12,12,12,12],
        12: [12,12,12,12,12,12,12,12,12,12,12,12],
    }

    def init(self):
        self.width = 360
        self.height = 120 + (9 * 30)
        self.tooltip = 'REBA evaluator (Table A/B/C) with minimal manual params.'

        self.input_sockets = [SocketTypes.Generic('Skeletons')]
        self.output_sockets = [
            SocketTypes.Number('REBA Score'),
            SocketTypes.Generic('Text'),
            SocketTypes.Generic('Components'),
            SocketTypes.Generic('Angles'),
            SocketTypes.Generic('Draw Commands'),
            SocketTypes.Generic('Summary'),
        ]

        self.param['lbl_load'] = Label(text='Load/Force add to A (0-3):')
        self.param['load'] = TextInput(text='0')

        self.param['lbl_coupling'] = Label(text='Coupling add to B (0-2):')
        self.param['coupling'] = TextInput(text='0')

        self.param['lbl_activity'] = Label(text='Activity add (0-1):')
        self.param['activity'] = TextInput(text='0')

        self.param['lbl_trunk_mod'] = Label(text='Trunk twist/sidebend + (0-1):')
        self.param['trunk_mod'] = TextInput(text='0')

        self.param['lbl_neck_mod'] = Label(text='Neck twist/sidebend + (0-1):')
        self.param['neck_mod'] = TextInput(text='0')

        self.param['lbl_upper_mod'] = Label(text='Upper arm abduct/shoulder + (0-2):')
        self.param['upper_mod'] = TextInput(text='0')

    def clamp(self, v, lo, hi):
        return lo if v < lo else hi if v > hi else v

    def log_and_safe(self, msg):
        self.logError(msg)
        self.output['REBA Score'].data = 0
        self.output['Text'].data = str(msg)
        self.output['Components'].data = {'error': msg}
        self.output['Angles'].data = None
        self.output['Draw Commands'].data = []
        self.output['Summary'].data = {'error': msg}

    def pick_first_person(self, skels):
        if skels is None:
            return None
        if isinstance(skels, dict):
            for key in ('persons', 'people', 'skeletons'):
                if key in skels and isinstance(skels[key], list) and skels[key]:
                    return skels[key][0]
            vals = list(skels.values())
            return vals[0] if vals else skels
        if isinstance(skels, list) and skels:
            return skels[0]
        return skels

    def get_point(self, person, idx):
        try:
            if person is None:
                return None
            if isinstance(person, dict) and 'keypoints' in person:
                kps = person['keypoints']
                # flat [x,y,score,...]
                if isinstance(kps, (list, tuple)) and kps and isinstance(kps[0], (int, float)):
                    base = idx * 3
                    if base + 1 < len(kps):
                        return (float(kps[base]), float(kps[base + 1]))

                if isinstance(kps, list) and idx < len(kps) and isinstance(kps[idx], (list, tuple)):
                    p = kps[idx]
                    if len(p) >= 2:
                        return (float(p[0]), float(p[1]))

                if isinstance(kps, list) and idx < len(kps) and isinstance(kps[idx], dict):
                    d = kps[idx]
                    if 'x' in d and 'y' in d:
                        return (float(d['x']), float(d['y']))
                    if 'position' in d and isinstance(d['position'], dict):
                        pos = d['position']
                        if 'x' in pos and 'y' in pos:
                            return (float(pos['x']), float(pos['y']))

            if isinstance(person, (list, tuple)) and idx < len(person):
                p = person[idx]
                if isinstance(p, (list, tuple)) and len(p) >= 2:
                    return (float(p[0]), float(p[1]))
        except Exception:
            return None
        return None


    def angle_vec(self, v1, v2):
        try:
            if math is None or v1 is None or v2 is None:
                return None
            x1, y1 = v1
            x2, y2 = v2
            n1 = math.hypot(x1, y1)
            n2 = math.hypot(x2, y2)
            if n1 == 0 or n2 == 0:
                return None
            cosv = (x1*x2 + y1*y2) / (n1*n2)
            cosv = max(-1.0, min(1.0, cosv))
            return math.degrees(math.acos(cosv))
        except Exception:
            return None

    # ----------------------------
    def score_trunk(self, trunk_deg):
        if trunk_deg is None:
            return 1
        if trunk_deg < 5:
            return 1
        if trunk_deg <= 20:
            return 2
        if trunk_deg <= 60:
            return 3
        return 4

    def score_neck(self, neck_deg):
        if neck_deg is None:
            return 1
        return 1 if neck_deg <= 20 else 2

    def score_legs(self, knee_flex_deg):
        base = 1
        add = 0
        if knee_flex_deg is not None:
            if 30 <= knee_flex_deg <= 60:
                add = 1
            elif knee_flex_deg > 60:
                add = 2
        return self.clamp(base + add, 1, 4)

    def score_upper_arm(self, upper_deg):
        if upper_deg is None:
            return 1
        if upper_deg <= 20:
            return 1
        if upper_deg <= 45:
            return 2
        if upper_deg <= 90:
            return 3
        return 4

    def score_lower_arm(self, elbow_internal_deg):
        if elbow_internal_deg is None:
            return 1
        return 1 if (60 <= elbow_internal_deg <= 100) else 2

    def score_wrist(self):
        return 1

    def lookup_A(self, trunk_s, neck_s, legs_s):
        trunk_s = self.clamp(int(trunk_s), 1, 5)  # tablo A trunk 1..5
        neck_s  = self.clamp(int(neck_s), 1, 3)   # tablo A neck 1..3
        legs_s  = self.clamp(int(legs_s), 1, 4)
        return self.TABLE_A[trunk_s][neck_s][legs_s]

    def lookup_B(self, upper_s, lower_s, wrist_s):
        upper_s = self.clamp(int(upper_s), 1, 6)
        lower_s = self.clamp(int(lower_s), 1, 2)
        wrist_s = self.clamp(int(wrist_s), 1, 3)
        return self.TABLE_B[upper_s][lower_s][wrist_s]

    def lookup_C(self, A_p, B_p):
        A_p = self.clamp(int(A_p), 1, 12)
        B_p = self.clamp(int(B_p), 1, 12)
        return self.TABLE_C[A_p][B_p - 1]

    def run(self):
        if math is None:
            self.log_and_safe("math library not available.")
            return

        skels = self.input['Skeletons'].data if 'Skeletons' in self.input else None
        if not skels:
            self.log_and_safe("No skeleton data connected.")
            return

        person = self.pick_first_person(skels)
        if person is None:
            self.log_and_safe("Skeleton exists but person could not be resolved.")
            return

        # COCO17 indices
        m = {
            'nose':0,
            'left_shoulder':5,'right_shoulder':6,
            'left_elbow':7,'right_elbow':8,
            'left_wrist':9,'right_wrist':10,
            'left_hip':11,'right_hip':12,
            'left_knee':13,'right_knee':14,
            'left_ankle':15,'right_ankle':16
        }

        ls = self.get_point(person, m['left_shoulder'])
        rs = self.get_point(person, m['right_shoulder'])
        lh = self.get_point(person, m['left_hip'])
        rh = self.get_point(person, m['right_hip'])
        le = self.get_point(person, m['left_elbow'])
        re = self.get_point(person, m['right_elbow'])
        lw = self.get_point(person, m['left_wrist'])
        rw = self.get_point(person, m['right_wrist'])
        lk = self.get_point(person, m['left_knee'])
        rk = self.get_point(person, m['right_knee'])
        nose = self.get_point(person, m['nose'])
        lank = self.get_point(person, m['left_ankle'])
        rank = self.get_point(person, m['right_ankle'])

        if not (ls and rs and lh and rh):
            self.log_and_safe("Missing keypoints (shoulders/hips). Try a clearer full-body image.")
            return

        shoulder_mid = ((ls[0]+rs[0])/2.0, (ls[1]+rs[1])/2.0)
        hip_mid = ((lh[0]+rh[0])/2.0, (lh[1]+rh[1])/2.0)

        v_up = (0.0, -1.0)  # image coords

        v_trunk = (shoulder_mid[0] - hip_mid[0], shoulder_mid[1] - hip_mid[1])
        trunk_deg = self.angle_vec(v_trunk, v_up)

        neck_deg = None
        if nose:
            v_neck = (nose[0] - shoulder_mid[0], nose[1] - shoulder_mid[1])
            neck_deg = self.angle_vec(v_neck, v_trunk)

        knee_internal = None
        left_knee_internal = None
        right_knee_internal = None
        if lh and lk and lank:
            left_knee_internal = self.angle_vec((lh[0]-lk[0], lh[1]-lk[1]), (lank[0]-lk[0], lank[1]-lk[1]))
        if rh and rk and rank:
            right_knee_internal = self.angle_vec((rh[0]-rk[0], rh[1]-rk[1]), (rank[0]-rk[0], rank[1]-rk[1]))

        vals = [x for x in (left_knee_internal, right_knee_internal) if x is not None]
        if vals:
            knee_internal = sum(vals)/float(len(vals))

        knee_flex = None
        if knee_internal is not None:
            knee_flex = max(0.0, 180.0 - knee_internal)

        upper_deg = None
        tmp = []
        if ls and le:
            tmp.append(self.angle_vec((le[0]-ls[0], le[1]-ls[1]), v_trunk))
        if rs and re:
            tmp.append(self.angle_vec((re[0]-rs[0], re[1]-rs[1]), v_trunk))
        tmp = [x for x in tmp if x is not None]
        if tmp:
            upper_deg = max(tmp)

        elbow_internal = None
        tmp = []
        if ls and le and lw:
            tmp.append(self.angle_vec((ls[0]-le[0], ls[1]-le[1]), (lw[0]-le[0], lw[1]-le[1])))
        if rs and re and rw:
            tmp.append(self.angle_vec((rs[0]-re[0], rs[1]-re[1]), (rw[0]-re[0], rw[1]-re[1])))
        tmp = [x for x in tmp if x is not None]
        if tmp:
            elbow_internal = max(tmp)

        # params
        def read_int(name, default=0):
            try:
                return int(self.param[name].text)
            except Exception:
                return default

        load = self.clamp(read_int('load', 0), 0, 3)
        coupling = self.clamp(read_int('coupling', 0), 0, 2)
        activity = self.clamp(read_int('activity', 0), 0, 1)
        trunk_mod = self.clamp(read_int('trunk_mod', 0), 0, 1)
        neck_mod = self.clamp(read_int('neck_mod', 0), 0, 1)
        upper_mod = self.clamp(read_int('upper_mod', 0), 0, 2)

        trunk_s = self.clamp(self.score_trunk(trunk_deg) + trunk_mod, 1, 5)
        neck_s  = self.clamp(self.score_neck(neck_deg) + neck_mod, 1, 3)
        legs_s  = self.score_legs(knee_flex)

        upper_s = self.clamp(self.score_upper_arm(upper_deg) + upper_mod, 1, 6)
        lower_s = self.score_lower_arm(elbow_internal)
        wrist_s = self.score_wrist()

        A = self.lookup_A(trunk_s, neck_s, legs_s)
        B = self.lookup_B(upper_s, lower_s, wrist_s)

        A_p = self.clamp(A + load, 1, 12)
        B_p = self.clamp(B + coupling, 1, 12)

        C = self.lookup_C(A_p, B_p)
        final = self.clamp(C + activity, 1, 15)

        txt = (
            f"REBA:{final} | trunk={trunk_s} neck={neck_s} legs={legs_s} => A={A}, A'={A_p} | "
            f"upper={upper_s} lower={lower_s} wrist={wrist_s} => B={B}, B'={B_p} | C={C} | "
            f"deg(trunk={trunk_deg}, neck={neck_deg}, kneeFlex={knee_flex}, upper={upper_deg}, elbow={elbow_internal})"
        )

        draw = [{
            'type': 'text',
            'pos': (10, 30),
            'text': txt,
            'color': (0, 0, 255) if final >= 8 else (0, 255, 0)
        }]

        components = {
            'scores': {
                'trunk': trunk_s, 'neck': neck_s, 'legs': legs_s,
                'upper': upper_s, 'lower': lower_s, 'wrist': wrist_s,
                'A': A, "A'": A_p, 'B': B, "B'": B_p, 'C': C,
                'load': load, 'coupling': coupling, 'activity': activity,
                'mods': {'trunk_mod': trunk_mod, 'neck_mod': neck_mod, 'upper_mod': upper_mod}
            },
            'limits': {
                'wrist_note': 'COCO17 -> wrist angle yok, default 1'
            }
        }

        angles = {
            'deg': {
                'trunk_from_vertical': trunk_deg,
                'neck_relative_to_trunk': neck_deg,
                'knee_flex': knee_flex,
                'upper_arm_relative_to_trunk': upper_deg,
                'elbow_internal': elbow_internal
            }
        }

        summary = {
            'REBA': int(final),
            'A': A, "A'": A_p,
            'B': B, "B'": B_p,
            'C': C
        }

        self.output['REBA Score'].data = int(final)
        self.output['Text'].data = txt
        self.output['Components'].data = components
        self.output['Angles'].data = angles
        self.output['Draw Commands'].data = draw
        self.output['Summary'].data = summary


add_block(REBA_Evaluator.op_code, REBA_Evaluator)

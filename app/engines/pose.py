import cv2
import math
import numpy as np

try:
    import mediapipe as mp
    try:
        mp_pose = mp.solutions.pose
    except AttributeError:
        import mediapipe.python.solutions as mp_solutions
        mp_pose = mp_solutions.pose
    HAS_MEDIAPIPE = True
except Exception:
    HAS_MEDIAPIPE = False


class PoseEstimator:
    def __init__(self):
        if HAS_MEDIAPIPE:
            self.pose = mp_pose.Pose(
                static_image_mode=True,
                model_complexity=2,
                enable_segmentation=False,
                min_detection_confidence=0.5
            )

    def extract_keypoints(self, image_bgr):
        """Extracts COCO/MediaPipe 33 keypoints normalized or in pixel coords."""
        h, w, _ = image_bgr.shape
        if not HAS_MEDIAPIPE:
            # Fallback mock keypoints if mediapipe not installed
            return None, {}

        image_rgb = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2RGB)
        results = self.pose.process(image_rgb)

        if not results.pose_landmarks:
            return None, {}

        landmarks = results.pose_landmarks.landmark
        keypoints_px = {}
        keypoints_norm = {}

        for idx, lm in enumerate(landmarks):
            keypoints_px[idx] = (int(lm.x * w), int(lm.y * h), lm.visibility)
            keypoints_norm[idx] = (lm.x, lm.y, lm.z, lm.visibility)

        return keypoints_px, keypoints_norm

    def calculate_angle(self, p1, p2, p3):
        """Calculates angle at p2 formed by p1-p2-p3."""
        try:
            if not p1 or not p2 or not p3:
                return None
            a = np.array([p1[0], p1[1]])
            b = np.array([p2[0], p2[1]])
            c = np.array([p3[0], p3[1]])

            ba = a - b
            bc = c - b

            cosine_angle = np.dot(ba, bc) / (np.linalg.norm(ba) * np.linalg.norm(bc) + 1e-6)
            cosine_angle = np.clip(cosine_angle, -1.0, 1.0)
            angle = np.degrees(np.arccos(cosine_angle))
            return float(angle)
        except Exception:
            return None

    def vector_angle_from_vertical(self, p1, p2):
        """Calculates angle of vector p1->p2 relative to vertical upward vector."""
        try:
            if not p1 or not p2:
                return None
            v = np.array([p2[0] - p1[0], p2[1] - p1[1]]) # p1 to p2
            vertical = np.array([0.0, -1.0]) # Image coords Y is down

            norm_v = np.linalg.norm(v)
            if norm_v < 1e-5:
                return 0.0

            cosine_angle = np.dot(v, vertical) / norm_v
            cosine_angle = np.clip(cosine_angle, -1.0, 1.0)
            angle = np.degrees(np.arccos(cosine_angle))
            return float(angle)
        except Exception:
            return None

    def draw_annotations(self, image_bgr, keypoints_px, angles, scores):
        """Draws skeleton, key angles, and risk badge on the image."""
        annotated = image_bgr.copy()
        h, w, _ = annotated.shape

        # Draw MediaPipe skeleton connections if available
        if HAS_MEDIAPIPE and keypoints_px:
            # Custom connections or standard drawing
            connections = mp_pose.POSE_CONNECTIONS
            for connection in connections:
                start_idx, end_idx = connection
                if start_idx in keypoints_px and end_idx in keypoints_px:
                    pt1 = (keypoints_px[start_idx][0], keypoints_px[start_idx][1])
                    pt2 = (keypoints_px[end_idx][0], keypoints_px[end_idx][1])
                    if keypoints_px[start_idx][2] > 0.3 and keypoints_px[end_idx][2] > 0.3:
                        cv2.line(annotated, pt1, pt2, (0, 255, 128), 2)

            for idx, pt in keypoints_px.items():
                if pt[2] > 0.3:
                    cv2.circle(annotated, (pt[0], pt[1]), 4, (0, 0, 255), -1)

        # Draw risk badge on top
        reba_score = scores.get('reba', {}).get('final_score', 0)
        rula_score = scores.get('rula', {}).get('final_score', 0)

        color = (0, 255, 0) # Green
        if max(reba_score, rula_score) >= 8:
            color = (0, 0, 255) # Red
        elif max(reba_score, rula_score) >= 4:
            color = (0, 165, 255) # Orange

        cv2.putText(annotated, f"REBA: {reba_score} | RULA: {rula_score}", (20, 40),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.9, (0, 0, 0), 4, cv2.LINE_AA)
        cv2.putText(annotated, f"REBA: {reba_score} | RULA: {rula_score}", (20, 40),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.9, color, 2, cv2.LINE_AA)

        return annotated

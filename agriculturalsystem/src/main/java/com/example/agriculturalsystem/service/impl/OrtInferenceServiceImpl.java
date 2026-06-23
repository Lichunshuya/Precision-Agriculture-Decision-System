package com.example.agriculturalsystem.service.impl;

import ai.onnxruntime.*;
import com.example.agriculturalsystem.service.OrtInferenceService;
import lombok.Getter;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

import javax.annotation.PostConstruct;
import javax.annotation.PreDestroy;
import java.awt.image.BufferedImage;
import java.nio.FloatBuffer;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Service
public class OrtInferenceServiceImpl implements OrtInferenceService {

    @Value("${model.onnx-path}")
    private String defaultModelPath;

    private OrtEnvironment env;
    private OrtSession activeSession;
    private String activeModelName = "未加载";
    private String activeFilePath;

    private static final int INPUT_SIZE = 224;

    private final Map<String, byte[]> modelCache = new ConcurrentHashMap<>();

    private static final String[] CLASS_NAMES = {
            "AnnualCrop", "Forest", "HerbaceousVegetation", "Highway", "Industrial",
            "Pasture", "PermanentCrop", "Residential", "River", "SeaLake"
    };

    private static final Map<String, String> EUROSAT_TO_CROP = new HashMap<>();

    static {
        EUROSAT_TO_CROP.put("AnnualCrop", "小麦");
        EUROSAT_TO_CROP.put("PermanentCrop", "玉米");
        EUROSAT_TO_CROP.put("HerbaceousVegetation", "水稻");
        EUROSAT_TO_CROP.put("Pasture", "大豆");
        EUROSAT_TO_CROP.put("Forest", "林地");
        EUROSAT_TO_CROP.put("Highway", "道路/建设用地");
        EUROSAT_TO_CROP.put("Industrial", "工业用地");
        EUROSAT_TO_CROP.put("Residential", "居民区");
        EUROSAT_TO_CROP.put("River", "水域");
        EUROSAT_TO_CROP.put("SeaLake", "水域");
    }

    @Getter
    public static class ClassificationResult {
        private final String className;
        private final String cropName;
        private final float confidence;
        private final float[] probabilities;

        public ClassificationResult(String className, String cropName, float confidence, float[] probabilities) {
            this.className = className;
            this.cropName = cropName;
            this.confidence = confidence;
            this.probabilities = probabilities;
        }
    }

    @Getter
    public static class ModelMetadata {
        private final String modelName;
        private final String activeFilePath;
        private final int inputChannels;
        private final int inputHeight;
        private final int inputWidth;
        private final int numClasses;
        private final String[] classNames;
        private final boolean loaded;

        public ModelMetadata(String modelName, String activeFilePath, int inputChannels, int inputHeight,
                             int inputWidth, int numClasses, String[] classNames, boolean loaded) {
            this.modelName = modelName;
            this.activeFilePath = activeFilePath;
            this.inputChannels = inputChannels;
            this.inputHeight = inputHeight;
            this.inputWidth = inputWidth;
            this.numClasses = numClasses;
            this.classNames = classNames;
            this.loaded = loaded;
        }
    }

    @Getter
    public static class ModelCompareResult {
        private final List<SingleModelResult> results;
        private final int totalModels;

        public ModelCompareResult(List<SingleModelResult> results) {
            this.results = results;
            this.totalModels = results.size();
        }
    }

    @Getter
    public static class SingleModelResult {
        private final String modelName;
        private final String className;
        private final String cropName;
        private final float confidence;
        private final float[] probabilities;

        public SingleModelResult(String modelName, String className, String cropName, float confidence, float[] probabilities) {
            this.modelName = modelName;
            this.className = className;
            this.cropName = cropName;
            this.confidence = confidence;
            this.probabilities = probabilities;
        }
    }

    @PostConstruct
    public void init() {
        try {
            env = OrtEnvironment.getEnvironment();
            String path = defaultModelPath.replace("classpath:", "");
            log.info("正在加载ONNX模型，路径: {}", path);
            loadModelFromPath(path, "配置的默认模型");
            log.info("ONNX Runtime 初始化完成，当前模型: {}", activeModelName);
        } catch (Exception e) {
            log.error("ONNX环境初始化失败: {}，模型路径: {}", e.getMessage(), defaultModelPath, e);
            activeSession = null;
        }
    }

    @PreDestroy
    public void destroy() {
        try {
            if (activeSession != null) activeSession.close();
            if (env != null) env.close();
        } catch (Exception e) {
            log.error("ONNX资源释放异常", e);
        }
    }

    public boolean switchModel(String filePath) {
        try {
            String path = filePath.startsWith("classpath:") ? filePath.replace("classpath:", "") : filePath;
            String modelDisplayName = deriveModelName(path);
            loadModelFromPath(path, modelDisplayName);
            return true;
        } catch (Exception e) {
            log.error("模型切换失败: {}", e.getMessage(), e);
            return false;
        }
    }

    private void loadModelFromPath(String path, String modelDisplayName) throws Exception {
        OrtSession.SessionOptions opts = new OrtSession.SessionOptions();
        opts.setOptimizationLevel(OrtSession.SessionOptions.OptLevel.BASIC_OPT);

        byte[] modelBytes;
        if (path.startsWith("/") || path.contains(":")) {
            java.io.File file = new java.io.File(path);
            if (file.exists()) {
                modelBytes = java.nio.file.Files.readAllBytes(file.toPath());
            } else {
                modelBytes = new ClassPathResource(path).getInputStream().readAllBytes();
            }
        } else {
            modelBytes = new ClassPathResource(path).getInputStream().readAllBytes();
        }

        OrtSession newSession = env.createSession(modelBytes, opts);

        if (activeSession != null) {
            activeSession.close();
        }

        activeSession = newSession;
        activeFilePath = path;
        activeModelName = modelDisplayName;

        modelCache.put(path, modelBytes);

        log.info("模型加载成功: {} (路径: {})", modelDisplayName, path);
        log.info("  输入: {}, 输出: {}",
                activeSession.getInputInfo().keySet(),
                activeSession.getOutputInfo().keySet());
    }

    private String deriveModelName(String path) {
        String fileName = path.contains("/") ? path.substring(path.lastIndexOf('/') + 1) : path;
        if (fileName.contains("cbam")) return "ResNet18 + CBAM";
        if (fileName.contains("se")) return "ResNet18 + SE";
        if (fileName.contains("baseline")) return "ResNet18 Baseline";
        return fileName;
    }

    public ModelCompareResult compareModels(BufferedImage image, List<com.example.agriculturalsystem.entity.ModelVersion> models) {
        List<SingleModelResult> results = new ArrayList<>();

        for (com.example.agriculturalsystem.entity.ModelVersion model : models) {
            try {
                byte[] modelBytes = getModelBytes(model.getFilePath());
                if (modelBytes == null) {
                    results.add(new SingleModelResult(model.getModelName(), "模型文件不存在", "未知", 0f, new float[CLASS_NAMES.length]));
                    continue;
                }

                OrtSession.SessionOptions opts = new OrtSession.SessionOptions();
                opts.setOptimizationLevel(OrtSession.SessionOptions.OptLevel.BASIC_OPT);
                OrtSession tempSession = env.createSession(modelBytes, opts);

                try {
                    float[] probs = runInference(image, tempSession);
                    int maxIdx = 0;
                    for (int i = 1; i < probs.length; i++) {
                        if (probs[i] > probs[maxIdx]) maxIdx = i;
                    }
                    String className = CLASS_NAMES[maxIdx];
                    String cropName = EUROSAT_TO_CROP.getOrDefault(className, "未知");
                    results.add(new SingleModelResult(model.getModelName(), className, cropName, probs[maxIdx], probs));
                } finally {
                    tempSession.close();
                }
            } catch (Exception e) {
                log.error("模型 {} 推理失败: {}", model.getModelName(), e.getMessage());
                results.add(new SingleModelResult(model.getModelName(), "推理失败", "未知", 0f, new float[CLASS_NAMES.length]));
            }
        }

        return new ModelCompareResult(results);
    }

    private byte[] getModelBytes(String filePath) {
        if (modelCache.containsKey(filePath)) {
            return modelCache.get(filePath);
        }
        try {
            String path = filePath.startsWith("classpath:") ? filePath.replace("classpath:", "") : filePath;
            byte[] bytes;
            if (path.startsWith("/") || path.contains(":")) {
                java.io.File file = new java.io.File(path);
                if (file.exists()) {
                    bytes = java.nio.file.Files.readAllBytes(file.toPath());
                } else {
                    bytes = new ClassPathResource(path).getInputStream().readAllBytes();
                }
            } else {
                bytes = new ClassPathResource(path).getInputStream().readAllBytes();
            }
            modelCache.put(filePath, bytes);
            return bytes;
        } catch (Exception e) {
            log.error("读取模型文件失败: {} - {}", filePath, e.getMessage());
            return null;
        }
    }

    @Override
    public String classify(BufferedImage image) {
        ClassificationResult result = classifyWithDetails(image);
        return result.getClassName();
    }

    @Override
    public float[] predict(BufferedImage image) {
        ClassificationResult result = classifyWithDetails(image);
        return result.getProbabilities();
    }

    @Override
    public ClassificationResult classifyWithDetails(BufferedImage image) {
        if (activeSession == null) {
            log.error("模型未加载，无法进行推理。请检查模型文件是否存在: {}", defaultModelPath);
            return new ClassificationResult("模型未加载", "未知", 0f, new float[CLASS_NAMES.length]);
        }
        try {
            log.info("开始推理，输入图像尺寸: {}x{}", image.getWidth(), image.getHeight());
            float[] probs = runInference(image, activeSession);
            int maxIdx = 0;
            for (int i = 1; i < probs.length; i++) {
                if (probs[i] > probs[maxIdx]) maxIdx = i;
            }
            String className = CLASS_NAMES[maxIdx];
            String cropName = EUROSAT_TO_CROP.getOrDefault(className, "未知");
            return new ClassificationResult(className, cropName, probs[maxIdx], probs);
        } catch (Exception e) {
            log.error("模型推理失败: {}", e.getMessage(), e);
            return new ClassificationResult("推理失败", "未知", 0f, new float[CLASS_NAMES.length]);
        }
    }

    @Override
    public ModelMetadata getModelMetadata() {
        if (activeSession == null) {
            return new ModelMetadata("未加载", "", 3, INPUT_SIZE, INPUT_SIZE,
                    CLASS_NAMES.length, CLASS_NAMES, false);
        }
        return new ModelMetadata(activeModelName, activeFilePath,
                3, INPUT_SIZE, INPUT_SIZE, CLASS_NAMES.length, CLASS_NAMES, true);
    }

    private float[] runInference(BufferedImage image, OrtSession session) throws Exception {
        if (image == null) {
            throw new IllegalArgumentException("输入图像不能为 null");
        }
        BufferedImage resized = resizeImage(image, INPUT_SIZE, INPUT_SIZE);
        float[][][][] inputArray = new float[1][3][INPUT_SIZE][INPUT_SIZE];

        float[] mean = {0.485f, 0.456f, 0.406f};
        float[] std = {0.229f, 0.224f, 0.225f};

        for (int y = 0; y < INPUT_SIZE; y++) {
            for (int x = 0; x < INPUT_SIZE; x++) {
                int rgb = resized.getRGB(x, y);
                float r = (((rgb >> 16) & 0xFF) / 255.0f - mean[0]) / std[0];
                float g = (((rgb >> 8) & 0xFF) / 255.0f - mean[1]) / std[1];
                float b = ((rgb & 0xFF) / 255.0f - mean[2]) / std[2];
                inputArray[0][0][y][x] = r;
                inputArray[0][1][y][x] = g;
                inputArray[0][2][y][x] = b;
            }
        }

        float[] flatInput = flatten(inputArray);
        OnnxTensor tensor = OnnxTensor.createTensor(env, FloatBuffer.wrap(flatInput), new long[]{1, 3, INPUT_SIZE, INPUT_SIZE});

        String inputName = session.getInputInfo().keySet().iterator().next();
        OrtSession.Result result = session.run(Collections.singletonMap(inputName, tensor));
        OnnxValue outputValue = result.get(0);
        Object rawOutput = outputValue.getValue();
        float[] outputProbs;

        if (rawOutput instanceof float[][]) {
            outputProbs = ((float[][]) rawOutput)[0];
        } else if (rawOutput instanceof float[]) {
            outputProbs = (float[]) rawOutput;
        } else {
            throw new RuntimeException("不支持的模型输出类型: " + rawOutput.getClass().getName()
                    + ", 期望 float[][] 或 float[]");
        }

        tensor.close();
        result.close();

        log.info("推理完成，输出维度: {}, 最大概率: {:.4f}", outputProbs.length,
                outputProbs.length > 0 ? outputProbs[0] : 0);

        return softmax(outputProbs);
    }

    private float[] softmax(float[] input) {
        float max = input[0];
        for (float v : input) {
            if (v > max) max = v;
        }
        double sum = 0.0;
        float[] exp = new float[input.length];
        for (int i = 0; i < input.length; i++) {
            exp[i] = (float) Math.exp(input[i] - max);
            sum += exp[i];
        }
        for (int i = 0; i < input.length; i++) {
            exp[i] /= sum;
        }
        return exp;
    }

    private float[] flatten(float[][][][] arr) {
        int total = 1 * 3 * INPUT_SIZE * INPUT_SIZE;
        float[] flat = new float[total];
        int idx = 0;
        for (int n = 0; n < 1; n++) {
            for (int c = 0; c < 3; c++) {
                for (int h = 0; h < INPUT_SIZE; h++) {
                    for (int w = 0; w < INPUT_SIZE; w++) {
                        flat[idx++] = arr[n][c][h][w];
                    }
                }
            }
        }
        return flat;
    }

    private BufferedImage resizeImage(BufferedImage original, int targetWidth, int targetHeight) {
        if (original == null) {
            throw new IllegalArgumentException("原始图像不能为 null");
        }
        BufferedImage resized = new BufferedImage(targetWidth, targetHeight, BufferedImage.TYPE_INT_RGB);
        java.awt.Graphics2D g2d = resized.createGraphics();
        g2d.setRenderingHint(java.awt.RenderingHints.KEY_INTERPOLATION,
                java.awt.RenderingHints.VALUE_INTERPOLATION_BILINEAR);
        g2d.drawImage(original, 0, 0, targetWidth, targetHeight, null);
        g2d.dispose();
        return resized;
    }
}

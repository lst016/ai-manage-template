package com.aimanage.service;

import com.aimanage.entity.EncryptedConfig;
import com.aimanage.repository.EncryptedConfigRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Cipher;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.Optional;

@Service
public class ConfigEncryptionService {
    
    private static final String ALGORITHM = "AES/GCM/NoPadding";
    private static final int GCM_IV_LENGTH = 12;
    private static final int GCM_TAG_LENGTH = 128;
    
    @Autowired
    private EncryptedConfigRepository encryptedConfigRepository;
    
    // Application encryption key - in production, this should come from secure vault
    @Value("${app.encryption.key:ThisIsA32ByteKeyForAES256Encrypt!}")
    private String appEncryptionKey;
    
    private SecretKey getSecretKey() {
        byte[] keyBytes = appEncryptionKey.getBytes(StandardCharsets.UTF_8);
        // Ensure key is 32 bytes for AES-256
        if (keyBytes.length < 32) {
            byte[] paddedKey = new byte[32];
            System.arraycopy(keyBytes, 0, paddedKey, 0, Math.min(keyBytes.length, 32));
            keyBytes = paddedKey;
        } else if (keyBytes.length > 32) {
            byte[] truncatedKey = new byte[32];
            System.arraycopy(keyBytes, 0, truncatedKey, 0, 32);
            keyBytes = truncatedKey;
        }
        return new SecretKeySpec(keyBytes, "AES");
    }
    
    /**
     * Encrypt plaintext using AES/GCM
     * Returns Base64 encoded string containing IV + ciphertext + tag
     */
    public String encrypt(String plainText) {
        if (plainText == null || plainText.isEmpty()) {
            return null;
        }
        
        try {
            SecretKey key = getSecretKey();
            Cipher cipher = Cipher.getInstance(ALGORITHM);
            
            // Generate random IV
            byte[] iv = new byte[GCM_IV_LENGTH];
            SecureRandom random = new SecureRandom();
            random.nextBytes(iv);
            
            GCMParameterSpec parameterSpec = new GCMParameterSpec(GCM_TAG_LENGTH, iv);
            cipher.init(Cipher.ENCRYPT_MODE, key, parameterSpec);
            
            byte[] cipherText = cipher.doFinal(plainText.getBytes(StandardCharsets.UTF_8));
            
            // Combine IV + ciphertext
            byte[] combined = new byte[iv.length + cipherText.length];
            System.arraycopy(iv, 0, combined, 0, iv.length);
            System.arraycopy(cipherText, 0, combined, iv.length, cipherText.length);
            
            return Base64.getEncoder().encodeToString(combined);
        } catch (Exception e) {
            throw new RuntimeException("Encryption failed: " + e.getMessage(), e);
        }
    }
    
    /**
     * Decrypt ciphertext that was encrypted with AES/GCM
     * Input should be Base64 encoded string containing IV + ciphertext + tag
     */
    public String decrypt(String cipherText) {
        if (cipherText == null || cipherText.isEmpty()) {
            return null;
        }
        
        try {
            SecretKey key = getSecretKey();
            Cipher cipher = Cipher.getInstance(ALGORITHM);
            
            byte[] combined = Base64.getDecoder().decode(cipherText);
            
            // Extract IV
            byte[] iv = new byte[GCM_IV_LENGTH];
            System.arraycopy(combined, 0, iv, 0, iv.length);
            
            // Extract ciphertext
            byte[] encrypted = new byte[combined.length - iv.length];
            System.arraycopy(combined, iv.length, encrypted, 0, encrypted.length);
            
            GCMParameterSpec parameterSpec = new GCMParameterSpec(GCM_TAG_LENGTH, iv);
            cipher.init(Cipher.DECRYPT_MODE, key, parameterSpec);
            
            byte[] plainText = cipher.doFinal(encrypted);
            return new String(plainText, StandardCharsets.UTF_8);
        } catch (Exception e) {
            throw new RuntimeException("Decryption failed: " + e.getMessage(), e);
        }
    }
    
    /**
     * Save encrypted config to database
     */
    @Transactional
    public EncryptedConfig saveConfig(String configKey, String plainValue) {
        String encryptedValue = encrypt(plainValue);
        
        Optional<EncryptedConfig> existing = encryptedConfigRepository.findByConfigKey(configKey);
        EncryptedConfig config;
        
        if (existing.isPresent()) {
            config = existing.get();
            config.setEncryptedValue(encryptedValue);
            config.setUpdatedAt(LocalDateTime.now());
        } else {
            config = new EncryptedConfig();
            config.setConfigKey(configKey);
            config.setEncryptedValue(encryptedValue);
            config.setAlgorithm(ALGORITHM);
            config.setIsActive(true);
            config.setCreatedAt(LocalDateTime.now());
            config.setUpdatedAt(LocalDateTime.now());
        }
        
        return encryptedConfigRepository.save(config);
    }
    
    /**
     * Get and decrypt config value by key
     */
    public String getDecryptedValue(String configKey) {
        EncryptedConfig config = encryptedConfigRepository.findByConfigKeyAndIsActiveTrue(configKey)
            .orElseThrow(() -> new RuntimeException("Encrypted config not found: " + configKey));
        return decrypt(config.getEncryptedValue());
    }
    
    /**
     * Get encrypted config by key (without decrypting)
     */
    public Optional<EncryptedConfig> getConfig(String configKey) {
        return encryptedConfigRepository.findByConfigKeyAndIsActiveTrue(configKey);
    }
    
    /**
     * List all encrypted configs (values are encrypted)
     */
    public java.util.List<EncryptedConfig> listConfigs() {
        return encryptedConfigRepository.findAll();
    }
    
    /**
     * Delete a config (soft delete by setting is_active = false)
     */
    @Transactional
    public void deleteConfig(String configKey) {
        EncryptedConfig config = encryptedConfigRepository.findByConfigKey(configKey)
            .orElseThrow(() -> new RuntimeException("Encrypted config not found: " + configKey));
        config.setIsActive(false);
        config.setUpdatedAt(LocalDateTime.now());
        encryptedConfigRepository.save(config);
    }
    
    /**
     * Rotate encryption key for all configs
     * This is a complex operation that requires re-encrypting all values
     */
    @Transactional
    public void rotateKey(String newKey) {
        this.appEncryptionKey = newKey;
        // Note: In production, you would need to:
        // 1. Decrypt all values with old key
        // 2. Update the key property
        // 3. Re-encrypt all values with new key
        // This is a simplified implementation
    }
}

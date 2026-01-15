package com.startup.colosseum.service;

import com.startup.colosseum.entity.User;
import com.startup.colosseum.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class UserService {

	private final UserRepository userRepository;
	private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

	public Optional<User> register(String username, String password) {
		if (userRepository.findByUsername(username).isPresent()) {
			return Optional.empty();
		}
		User user = new User();
		user.setUsername(username);
		user.setPasswordHash(passwordEncoder.encode(password));
		return Optional.of(userRepository.save(user));
	}

	public Optional<User> authenticate(String username, String rawPassword) {
		return userRepository.findByUsername(username)
				.filter(user -> passwordEncoder.matches(rawPassword, user.getPasswordHash()));
	}

	public Optional<User> findById(Long id) {
		return userRepository.findById(id);
	}

	public User save(User user) {
		return userRepository.save(user);
	}
}
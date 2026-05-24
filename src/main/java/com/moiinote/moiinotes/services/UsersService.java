package com.moiinote.moiinotes.services;
 
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.moiinote.moiinotes.dto.request.RegisterRequestDTO;
import com.moiinote.moiinotes.dto.response.RegisterResponseDTO;
import com.moiinote.moiinotes.model.Users;
import com.moiinote.moiinotes.repository.UsersRepository;


@Service
public class UsersService implements UserDetailsService {

    public final UsersRepository usersRepository ;
    private final PasswordEncoder passwordEncoder;

    public UsersService( UsersRepository  usersRepository , PasswordEncoder passwordEncoder){
        this.usersRepository = usersRepository;
        this.passwordEncoder = passwordEncoder;
    }


    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        return usersRepository.findByUsername(username).orElseThrow(() -> new UsernameNotFoundException("User not Found"+username));
    }

    @Transactional
    public RegisterResponseDTO create(RegisterRequestDTO request){
        String plainPassword = request.password();
        Users user = new Users(request.username(), passwordEncoder.encode(plainPassword));
        usersRepository.save(user);
        return new RegisterResponseDTO("User created successfully");
    }

     

}

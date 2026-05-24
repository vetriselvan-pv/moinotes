package com.moiinote.moiinotes.services;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.moiinote.moiinotes.repository.UsersRepository;

@Service
public class UsersService implements UserDetailsService {

    public final UsersRepository usersRepository ;

    public UsersService( UsersRepository  usersRepository ){
        this.usersRepository = usersRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        return usersRepository.findByUsername(username).orElseThrow(() -> new UsernameNotFoundException("User not Found"+username));
    }

}
